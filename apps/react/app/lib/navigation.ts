import { createElement, type ComponentType } from 'react';
import { Frame, PageBase, type NavigationEntry } from '@nativescript/core';
import { document } from 'dominative';
import { render } from '@nativescript-community/react';

/** Map of registered screen components by moduleName / alias. */
const screenRegistry = new Map<string, ComponentType<any>>();

/**
 * Register a React component as a NativeScript page module.
 *
 * @param name The module name (e.g. "screens/DetailsScreen", "DetailsScreen", or "details")
 * @param Component The React component returning <page>
 */
export function registerPage(name: string, Component: ComponentType<any>) {
  screenRegistry.set(name, Component);
  screenRegistry.set(name.toLowerCase(), Component);

  const baseName = name.split('/').pop() || name;
  screenRegistry.set(baseName, Component);
  screenRegistry.set(baseName.toLowerCase(), Component);

  // Parity with core NativeScript's global.registerModule
  const g = globalThis as any;
  if (typeof g.registerModule === 'function') {
    const loader = () => ({
      createPage: (context?: any) => renderScreenToPage(Component, context),
    });
    g.registerModule(name, loader);
    g.registerModule(name.toLowerCase(), loader);
    g.registerModule(baseName, loader);
    g.registerModule(baseName.toLowerCase(), loader);
  }
}

/**
 * Render a React component returning <page> into a native Page element.
 */
export function renderScreenToPage(
  Component: ComponentType<any>,
  props: Record<string, any> = {}
): PageBase {
  const fragment = document.createDocumentFragment();
  const dispose = render(createElement(Component, props), fragment);

  const page = (fragment.firstChild as unknown) as PageBase;
  if (!page || !(page instanceof PageBase)) {
    throw new Error(
      `[navigation] Screen component "${Component.name || 'Component'}" must return a <page> element at its root.`
    );
  }

  // Clean up React root when the native page is popped/unloaded
  page.once('unloaded', () => {
    setTimeout(() => {
      // If page is no longer attached to a frame, unmount it
      if (!page.frame) {
        try {
          dispose?.();
        } catch (_) {}
      }
    }, 150);
  });

  return page;
}

/**
 * Auto-discover and register all screen components in `app/screens/` using Vite.
 */
export function autoRegisterScreens() {
  try {
    const screens = (import.meta as any).glob(
      ['../screens/**/*.{tsx,jsx}', './screens/**/*.{tsx,jsx}'],
      { eager: true }
    );
    for (const [path, mod] of Object.entries(screens)) {
      const match = path.match(/(?:^|\/)screens\/(.+)\.(?:tsx|jsx)$/);
      if (!match) continue;

      const screenPath = match[1]; // e.g. "details" or "main"
      const Component =
        (mod as any).default ||
        (mod as any)[screenPath] ||
        (mod as any)[screenPath.charAt(0).toUpperCase() + screenPath.slice(1)] ||
        Object.values(mod as any).find((v) => typeof v === 'function');

      if (typeof Component === 'function') {
        registerPage(`screens/${screenPath}`, Component);
        registerPage(screenPath, Component);
      }
    }
    console.log(
      `[navigation] Registered ${screenRegistry.size} screen aliases via Vite:`,
      Array.from(screenRegistry.keys())
    );
  } catch (err) {
    console.warn('[navigation] autoRegisterScreens error:', err);
  }
}

/**
 * Intercept Frame.prototype.navigate to resolve entry.moduleName into React <page> instances.
 */
let isInstalled = false;
export function installModuleNavigation() {
  if (isInstalled) return;
  isInstalled = true;

  const originalNavigate = Frame.prototype.navigate;

  Frame.prototype.navigate = function (param: any) {
    const entry: NavigationEntry =
      typeof param === 'string' ? { moduleName: param } : { ...param };

    if (entry.moduleName) {
      const normalizedName = entry.moduleName.replace(/^\.\/?/, '');
      const Component =
        screenRegistry.get(entry.moduleName) ||
        screenRegistry.get(normalizedName) ||
        screenRegistry.get(entry.moduleName.toLowerCase()) ||
        screenRegistry.get(normalizedName.toLowerCase());

      if (Component) {
        entry.create = () => renderScreenToPage(Component, entry.context || {});
      } else {
        console.warn(
          `[navigation] Screen "${entry.moduleName}" not found in registry. Registered screens:`,
          Array.from(screenRegistry.keys())
        );
      }
    }

    return originalNavigate.call(this, entry);
  };

  autoRegisterScreens();
  console.log('[navigation] NativeScript moduleName navigation installed.');
}

// ── Backwards compatibility helpers ──────────────────────────────────────────

const frameMap = new Map<string, Frame>();

export function registerFrame(id: string, frame: unknown) {
  if (frame) {
    frameMap.set(id, frame as Frame);
  } else {
    frameMap.delete(id);
  }
}

export function getFrame(frameId: string): Frame {
  const frame = frameMap.get(frameId) ?? (Frame.getFrameById(frameId) as Frame | undefined);
  if (!frame) {
    throw new Error(`No frame found with id "${frameId}".`);
  }
  return frame;
}

export function goBack(frameId?: string) {
  if (frameId) {
    const frame = getFrame(frameId);
    if (frame.canGoBack()) frame.goBack();
  } else {
    const frame = Frame.topmost();
    if (frame?.canGoBack()) frame.goBack();
  }
}
