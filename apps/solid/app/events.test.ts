import { afterEach, expect, it, vi } from 'vitest';
import { createMemo, createRoot, createSignal, flush, getObserver, getOwner, resetErrorHalt } from 'solid-js';
import { createElement, effect, setProp } from '@nativescript-community/solid-js';

vi.mock('@nativescript/core', () => ({ Application: {}, Frame: class {}, Page: class {} }));
vi.mock('dominative', async () => {
  // @ts-expect-error No bundled typings for undom-ng.
  const { createEnvironment } = await import('undom-ng');
  const env = createEnvironment({
    onSetAttributeNS(this: any, _ns: unknown, name: string, value: unknown) {
      this.dispatchEvent({ type: `${name}Change`, value, bubbles: true });
    },
  });
  const document = env.createDocument(null, 'root');
  return {
    aliasTagName() {},
    globalRegister: () => vi.stubGlobal('document', document),
  };
});

const disposers: (() => void)[] = [];
afterEach(() => {
  for (const dispose of disposers.splice(0)) dispose();
  resetErrorHalt();
});

it('allows an ordinary setter during a synchronous native binding echo', () => {
  const [checked, setChecked] = createSignal(true);
  const listeners = new Set<(event: { value: boolean }) => void>();
  const node = {
    addEventListener(_name: string, listener: (event: { value: boolean }) => void) {
      listeners.add(listener);
    },
    removeEventListener(_name: string, listener: (event: { value: boolean }) => void) {
      listeners.delete(listener);
    },
    setAttribute(_name: string, value: boolean) {
      for (const listener of listeners) listener({ value });
    },
  };
  const change = vi.fn(({ value }: { value: boolean }) => { setChecked(value); });
  let dispose = () => {};
  try {
    createRoot(stop => {
      dispose = stop;
      setProp(node, 'on:checkedChange', change);
      effect(checked, value => { setProp(node, 'checked', value); });
    });
    flush();
    expect(checked()).toBe(true);
    expect(change).toHaveBeenCalledWith({ value: true });
  } finally {
    dispose();
    resetErrorHalt();
  }
});

it.each([
  { property: 'text', initial: 'Alex', changes: ['Ada', 'Ada', '', 'Grace'] },
  { property: 'checked', initial: true, changes: [false, false, true, false] },
])('preserves $property echoes and repeated user changes with raw setters', ({ property, initial, changes }) => {
  const [value, setValue] = createSignal<string | boolean>(initial);
  const node = createElement(property === 'text' ? 'textfield' : 'switch');
  const change = vi.fn((event: { value: string | boolean }) => { setValue(event.value); });
  createRoot(dispose => {
    disposers.push(dispose);
    setProp(node, `on:${property}Change`, change);
    effect(value, next => { setProp(node, property, next); });
  });
  flush();
  const expected = [initial];
  expect(change.mock.calls.map(([event]) => event.value)).toEqual(expected);
  let previous = initial;
  for (const next of changes) {
    node.dispatchEvent({ type: `${property}Change`, value: next, bubbles: true });
    expected.push(next);
    flush();
    if (next !== previous) expected.push(next);
    expect(value()).toBe(next);
    expect(change.mock.calls.map(([event]) => event.value)).toEqual(expected);
    previous = next;
  }
  setValue(initial);
  flush();
  expect(change.mock.calls.map(([event]) => event.value)).toEqual([...expected, initial]);
});

it.each(['on:', 'oncapture:'])('preserves receiver, arguments, return, and thrown identity for %s', prefix => {
  const node = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const result = {};
  const failure = {};
  const receiver = {};
  const args = [{ value: 'text' }, 42, false];
  const original = vi.fn(function (this: unknown, ...received: unknown[]) {
    expect(this).toBe(receiver);
    expect(received).toEqual(args);
    return result;
  });
  setProp(node, `${prefix}TextChange`, original);
  const listener = node.addEventListener.mock.calls[0][1];
  expect(node.addEventListener.mock.calls[0]).toEqual(
    prefix === 'on:' ? ['TextChange', listener] : ['TextChange', listener, true],
  );
  expect(listener.apply(receiver, args)).toBe(result);
  expect(original).toHaveBeenCalledTimes(1);
  original.mockImplementationOnce(() => { throw failure; });
  let caught;
  try { listener.apply(receiver, args); } catch (error) { caught = error; }
  expect(caught).toBe(failure);
});

it.each([false, true])('restores ownership and tracking after dispatch, throws=%s', throws => {
  const node = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const [inside, setInside] = createSignal(0);
  const [before, setBefore] = createSignal(0);
  const [after, setAfter] = createSignal(0);
  const failure = {};
  const original = vi.fn(() => {
    expect(getOwner()).toBeNull();
    expect(getObserver()).toBeNull();
    inside();
    if (throws) throw failure;
  });
  setProp(node, 'on:tap', original);
  const listener = node.addEventListener.mock.calls[0][1];
  let read = () => 0;
  createRoot(dispose => {
    disposers.push(dispose);
    read = createMemo(() => {
      const owner = getOwner();
      const observer = getObserver();
      expect(owner).not.toBeNull();
      expect(observer).not.toBeNull();
      const first = before();
      let caught;
      try { listener(); } catch (error) { caught = error; }
      expect(caught).toBe(throws ? failure : undefined);
      expect(getOwner()).toBe(owner);
      expect(getObserver()).toBe(observer);
      return first + after();
    });
    expect(read()).toBe(0);
  });
  setInside(1);
  flush();
  expect(read()).toBe(0);
  expect(original).toHaveBeenCalledTimes(1);
  setBefore(1);
  flush();
  expect(read()).toBe(1);
  expect(original).toHaveBeenCalledTimes(2);
  setAfter(1);
  flush();
  expect(read()).toBe(2);
  expect(original).toHaveBeenCalledTimes(3);
});

it.each(['on:', 'oncapture:'])('replaces and removes callbacks for %s', prefix => {
  const node = createElement('button');
  const first = vi.fn();
  const second = vi.fn();
  const dispatch = () => node.dispatchEvent({ type: 'Tap', bubbles: true });
  setProp(node, `${prefix}Tap`, first);
  dispatch();
  expect(first).toHaveBeenCalledTimes(1);
  setProp(node, `${prefix}Tap`, second, first);
  dispatch();
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);
  setProp(node, `${prefix}Tap`, undefined, second);
  dispatch();
  expect(second).toHaveBeenCalledTimes(1);
  setProp(node, `${prefix}Tap`, first);
  dispatch();
  expect(first).toHaveBeenCalledTimes(2);
});

it('keeps a shared callback removable across nodes, event names, and phases', () => {
  const first = createElement('button');
  const second = createElement('button');
  const listener = vi.fn();
  const registrations = [
    [first, 'on:tap'], [first, 'oncapture:tap'], [first, 'on:other'], [second, 'on:tap'],
  ] as const;
  const dispatch = () => {
    first.dispatchEvent({ type: 'tap', bubbles: true });
    first.dispatchEvent({ type: 'other', bubbles: true });
    second.dispatchEvent({ type: 'tap', bubbles: true });
  };
  for (const [node, event] of registrations) setProp(node, event, listener);
  dispatch();
  expect(listener).toHaveBeenCalledTimes(4);
  setProp(first, 'on:tap', undefined, listener);
  setProp(first, 'on:tap', listener);
  dispatch();
  expect(listener).toHaveBeenCalledTimes(8);
  for (const [node, event] of registrations) setProp(node, event, null, listener);
  dispatch();
  expect(listener).toHaveBeenCalledTimes(8);
});

it.each(['on:', 'oncapture:'])('preserves native duplicate registration semantics for %s', prefix => {
  const node = createElement('button');
  const listener = vi.fn();
  const dispatch = () => node.dispatchEvent({ type: 'tap', bubbles: true });
  setProp(node, `${prefix}tap`, listener);
  setProp(node, `${prefix}tap`, listener);
  setProp(node, `${prefix}tap`, listener, listener);
  dispatch();
  expect(listener).toHaveBeenCalledTimes(1);
  setProp(node, `${prefix}tap`, null, listener);
  dispatch();
  expect(listener).toHaveBeenCalledTimes(1);
  setProp(node, `${prefix}tap`, listener);
  dispatch();
  expect(listener).toHaveBeenCalledTimes(2);
});
