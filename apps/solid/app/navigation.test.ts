import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Frame } from '@nativescript/core';
import { document } from 'dominative';
import { createRoot, createSignal, flush, onCleanup } from 'solid-js';
import { createElement, effect, insert, ref, setProp } from '@nativescript-community/solid-js';
import {
  refreshCurrentScreen, registerScreen, setupNavigation,
  type ScreenProps,
} from '@nativescript-community/solid-js';

const native = vi.hoisted(() => {
  class Events {
    listeners = new Map<string, Set<(args: any) => void>>();
    on(name: string, listener: (args: any) => void) {
      if (!this.listeners.has(name)) this.listeners.set(name, new Set());
      this.listeners.get(name)!.add(listener);
    }
    off(name: string, listener: (args: any) => void) {
      const listeners = this.listeners.get(name);
      listeners?.delete(listener);
      if (!listeners?.size) this.listeners.delete(name);
    }
    emit(name: string) {
      for (const listener of this.listeners.get(name) ?? []) listener({ object: this });
    }
  }
  return {
    Application: Object.assign(new Events(), { exitEvent: 'exit' }),
    Frame: class FakeFrame extends Events {
      static navigatedToEvent = 'navigatedTo';
      currentPage: any;
      backStack: { resolvedPage: any }[] = [];
      replacePage = vi.fn();
    },
    Page: class FakePage extends Events {
      static navigatingToEvent = 'navigatingTo';
      navigationContext: unknown;
      actionBarHidden = false;
      backgroundColor = '';
      actionBar: unknown;
      content: unknown;
      declare parentNode: { childNodes: unknown[] } | null;
      cleanup = vi.fn();
      navigate(context: unknown) {
        this.navigationContext = context;
        const event = { type: 'navigatingTo', object: this, context };
        for (const listener of this.listeners.get('navigatingTo') ?? []) listener(event);
        (this as any).dispatchEvent(event);
      }
    },
  };
});
type FakePage = InstanceType<typeof native.Page>;

vi.mock('@nativescript/core', () => native);
vi.mock('dominative', async () => {
  // undom-ng has no declarations. Use its real fragment and event implementation.
  // @ts-expect-error No bundled typings for undom-ng.
  const { createEnvironment } = await import('undom-ng');
  const env = createEnvironment({
    onSetAttributeNS(this: any, _ns: unknown, name: string, value: unknown) {
      this[name] = value;
    },
    onInsertBefore(this: any, child: any) {
      if (this instanceof native.Page) {
        if (child.localName === 'actionbar') this.actionBar = child;
        else this.content = child;
      }
    },
  });
  env.registerElement('page', native.Page);
  const document = env.createDocument(null, 'root');
  return {
    document,
    aliasTagName() {},
    globalRegister: () => vi.stubGlobal('document', document),
  };
});

const modules = new Map<string, () => { createPage: () => FakePage }>();
let root: InstanceType<typeof native.Frame>;
let teardown: () => void;
const frame = (currentPage: FakePage, back: FakePage[] = []) => {
  root.currentPage = currentPage;
  root.backStack = back.map(resolvedPage => ({ resolvedPage }));
  return root;
};
const nativeFrame = (value: InstanceType<typeof native.Frame>) => value as unknown as Frame;
const navigatedTo = () => root.emit(native.Frame.navigatedToEvent);

beforeEach(() => {
  modules.clear();
  root = new native.Frame();
  teardown = setupNavigation(nativeFrame(root));
  vi.stubGlobal('document', document);
  vi.stubGlobal('registerModule', (name: string, load: () => any) => modules.set(name, load));
});
afterEach(() => {
  teardown();
  vi.unstubAllGlobals();
});

function screenPage(_props: ScreenProps): FakePage {
  const page = createElement('page');
  onCleanup(page.cleanup);
  return page;
}

function mount(name = 'feed', screen: (props: ScreenProps) => any = screenPage) {
  registerScreen(`screens/${name}`, { default: screen });
  return modules.get(`screens/${name}`)!().createPage();
}

describe('native module screen lifecycle', () => {
  it('returns the Page created by the screen without a wrapper Page', () => {
    const screenPage = createElement('page');
    const page = mount('owned', () => screenPage);
    expect(page).toBe(screenPage);
  });

  it('keeps Page refs, properties, native events, ActionBar, and content on the returned Page', () => {
    let screenRef: FakePage | undefined;
    const navigatingTo = vi.fn();
    const actionBar = createElement('actionbar');
    const content = createElement('stacklayout');
    const [hidden, setHidden] = createSignal(true);
    const page = mount('owned', () => {
      const page = createElement('page', { backgroundColor: 'navy' });
      ref(() => (value: FakePage) => { screenRef = value; }, page);
      setProp(page, 'on:navigatingTo', navigatingTo);
      effect(hidden, value => { setProp(page, 'actionBarHidden', value); });
      insert(page, [actionBar, content]);
      return page;
    });
    expect(page).toBe(screenRef);
    expect(page.backgroundColor).toBe('navy');
    expect(page.actionBarHidden).toBe(true);
    expect(page.actionBar).toBe(actionBar);
    expect(page.content).toBe(content);
    page.navigate({ id: 5 });
    expect(navigatingTo).toHaveBeenCalledWith(expect.objectContaining({ object: page, context: { id: 5 } }));
    setHidden(false);
    flush();
    expect(page.actionBarHidden).toBe(false);
  });

  it('resolves nested arrays and accessors to the same synchronous Page', () => {
    const page = createElement('page');
    expect(mount('nested', () => () => [null, [() => page], false])).toBe(page);
  });

  it.each([
    ['no root', () => null],
    ['empty array', () => []],
    ['unresolved root', () => () => undefined],
    ['multiple Pages', () => [createElement('page'), createElement('page')]],
    ['non-Page root', () => createElement('stacklayout')],
    ['text root', () => 'not a page'],
    ['Page with a sibling', () => [createElement('page'), createElement('actionbar')]],
  ])('rejects %s and disposes the failed screen', (_name, root) => {
    const cleanup = vi.fn();
    let nodes: any[] = [];
    expect(() => mount('invalid', () => {
      onCleanup(cleanup);
      const result = root();
      nodes = Array.isArray(result) ? result : [result];
      return result;
    })).toThrow('must return exactly one synchronous <page> root');
    expect(cleanup).toHaveBeenCalledOnce();
    for (const node of nodes) {
      if (node && typeof node === 'object') expect(node.parentNode).toBeNull();
    }
    teardown();
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it('disposes a screen that throws during construction', () => {
    const cleanup = vi.fn();
    expect(() => mount('broken', () => {
      onCleanup(cleanup);
      throw new Error('screen failed');
    })).toThrow('screen failed');
    expect(cleanup).toHaveBeenCalledOnce();
    teardown();
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it('survives disposal of the Solid owner that initiated navigation', () => {
    let disposeSource!: () => void;
    let page!: FakePage;
    createRoot(dispose => {
      disposeSource = dispose;
      page = mount('details', props => {
        const page = screenPage(props);
        effect(() => props.context().id, id => { setProp(page, 'backgroundColor', String(id)); });
        return page;
      });
    });
    disposeSource();
    expect(page.cleanup).not.toHaveBeenCalled();
    expect(page.parentNode?.childNodes).toContain(page);
    page.navigate({ id: 7 });
    flush();
    expect(page.backgroundColor).toBe('7');
    teardown();
    expect(page.cleanup).toHaveBeenCalledOnce();
    expect(page.parentNode).toBeNull();
  });

  it('registers a Core createPage factory and receives navigation context reactively', () => {
    let props!: ScreenProps;
    const page = mount('details', value => { props = value; return screenPage(value); });
    page.navigate({ id: 2 });
    flush();
    expect(props.context()).toEqual({ id: 2 });
    page.navigate({ id: 3 });
    flush();
    expect(props.context().id).toBe(3);
    page.navigate(undefined);
    flush();
    expect(props.context()).toEqual({ context: undefined });
    page.navigate([1, 2]);
    flush();
    expect(props.context()).toEqual({ context: [1, 2] });
  });

  it('keeps the previous screen alive on forward navigation, then disposes the popped page', () => {
    const feed = mount();
    feed.navigate(undefined);
    const details = mount('details');
    details.navigate({ id: 1 });
    frame(details, [feed]);
    navigatedTo();
    expect(feed.cleanup).not.toHaveBeenCalled();
    expect(details.cleanup).not.toHaveBeenCalled();
    frame(feed);
    navigatedTo();
    expect(feed.cleanup).not.toHaveBeenCalled();
    expect(details.cleanup).toHaveBeenCalledOnce();
    expect(details.listeners.size).toBe(0);
    expect(details.parentNode).toBeNull();
  });

  it('disposes replaced/clearHistory screens but not pending queued pages', () => {
    const old = mount();
    old.navigate({});
    const current = mount('settings');
    current.navigate({});
    const queued = mount('account');
    frame(current);
    navigatedTo();
    expect(old.cleanup).toHaveBeenCalledOnce();
    expect(current.cleanup).not.toHaveBeenCalled();
    expect(queued.cleanup).not.toHaveBeenCalled();
  });

  it('refreshes using native replacePage without resetting history or losing context', () => {
    const feed = mount();
    feed.navigate({});
    const page = mount('details');
    page.navigate({ id: 3 });
    const root = frame(page, [feed]);
    root.replacePage.mockImplementation(entry => {
      root.currentPage = modules.get(entry.moduleName)!().createPage();
      root.currentPage.navigate(entry.context);
    });
    refreshCurrentScreen(nativeFrame(root));
    expect(root.replacePage).toHaveBeenCalledWith({
      moduleName: 'screens/details', context: { id: 3 }, animated: false,
    });
    expect(root.currentPage).not.toBe(page);
    expect(root.currentPage.navigationContext).toEqual({ id: 3 });
    expect(root.backStack[0].resolvedPage).toBe(feed);
    navigatedTo();
    navigatedTo();
    expect(page.cleanup).toHaveBeenCalledOnce();
    expect(root.currentPage.cleanup).not.toHaveBeenCalled();
    expect(feed.cleanup).not.toHaveBeenCalled();
  });

  it('rejects missing default exports', () => {
    expect(() => registerScreen('screens/broken', { default: undefined! }))
      .toThrow('must default-export a Solid screen component');
  });

  it('disposes all mounted and queued screens on exit, once', () => {
    const feed = mount();
    feed.navigate({});
    const details = mount('details');
    details.navigate({});
    frame(details, [feed]);
    const queued = mount('account');
    native.Application.emit(native.Application.exitEvent);
    native.Application.emit(native.Application.exitEvent);
    teardown();
    for (const page of [feed, details, queued]) {
      expect(page.cleanup).toHaveBeenCalledOnce();
      expect(page.listeners.size).toBe(0);
      expect(page.parentNode).toBeNull();
    }
    expect(root.listeners.size).toBe(0);
    expect(native.Application.listeners.size).toBe(0);
  });

  it('returns the same teardown without adding listeners on repeated setup', () => {
    expect(setupNavigation(nativeFrame(root))).toBe(teardown);
    expect(root.listeners.get(native.Frame.navigatedToEvent)?.size).toBe(1);
    expect(native.Application.listeners.get(native.Application.exitEvent)?.size).toBe(1);
    const queued = mount();
    teardown();
    teardown();
    navigatedTo();
    expect(queued.cleanup).toHaveBeenCalledOnce();
    expect(root.listeners.size).toBe(0);
    expect(native.Application.listeners.size).toBe(0);
  });

  it('tears down retained and pending roots and preserves unrelated listeners', () => {
    const nativeListener = vi.fn();
    root.on(native.Frame.navigatedToEvent, nativeListener);
    native.Application.on(native.Application.exitEvent, nativeListener);
    const retained = mount();
    retained.navigate({});
    frame(retained);
    const queued = mount('details');
    teardown();
    teardown();
    expect(retained.cleanup).toHaveBeenCalledOnce();
    expect(queued.cleanup).toHaveBeenCalledOnce();
    expect(retained.listeners.size).toBe(0);
    expect(queued.listeners.size).toBe(0);
    expect(root.listeners.get(native.Frame.navigatedToEvent)).toEqual(new Set([nativeListener]));
    expect(native.Application.listeners.get(native.Application.exitEvent)).toEqual(new Set([nativeListener]));
    root.off(native.Frame.navigatedToEvent, nativeListener);
    native.Application.off(native.Application.exitEvent, nativeListener);
  });

  it('rejects a second active Frame without changing ownership, then releases it', () => {
    const second = new native.Frame();
    const page = mount();
    expect(() => setupNavigation(nativeFrame(second))).toThrow('Only one active root Frame');
    expect(second.listeners.size).toBe(0);
    expect(root.listeners.get(native.Frame.navigatedToEvent)?.size).toBe(1);
    expect(native.Application.listeners.get(native.Application.exitEvent)?.size).toBe(1);
    expect(page.cleanup).not.toHaveBeenCalled();
    expect(setupNavigation(nativeFrame(root))).toBe(teardown);
    teardown();
    expect(page.cleanup).toHaveBeenCalledOnce();
    const stopSecond = setupNavigation(nativeFrame(second));
    teardown();
    expect(second.listeners.get(native.Frame.navigatedToEvent)?.size).toBe(1);
    expect(native.Application.listeners.get(native.Application.exitEvent)?.size).toBe(1);
    stopSecond();
    expect(second.listeners.size).toBe(0);
    expect(native.Application.listeners.size).toBe(0);
  });

  it('can set up the same Frame again after exit', () => {
    native.Application.emit(native.Application.exitEvent);
    const stop = setupNavigation(nativeFrame(root));
    expect(stop).not.toBe(teardown);
    const queued = mount();
    teardown();
    expect(queued.cleanup).not.toHaveBeenCalled();
    stop();
    expect(queued.cleanup).toHaveBeenCalledOnce();
  });

  it('loads the client Solid 2 runtime, not its non-reactive SSR entry', () => {
    const [count, setCount] = createSignal(0);
    setCount(1);
    flush();
    expect(count()).toBe(1);
  });
});
