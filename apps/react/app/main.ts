import { Application } from '@nativescript/core';
import { render } from '@nativescript-community/react';
import { document } from 'dominative';
import { onHmrUpdate } from '@nativescript/vite/hmr/shared/runtime/hooks';
import { installModuleNavigation } from './lib/navigation';
import { App } from './app';

// Install NativeScript moduleName navigation for React <page> components
installModuleNavigation();

// document.body is a bare container Page for the root TabView — each tab's
// <page> renders its own ActionBar inside its frame, so hide the body's slot.
document.body.actionBarHidden = true;

let dispose: (() => void) | undefined;

function mount(Component: any) {
  try {
    dispose?.();
  } catch (err) {
    // Disposing a stale HMR root can throw — the remount below replaces it.
    console.warn('[ns-react-hmr] prev root dispose failed:', err);
  }
  while (document.body && document.body.firstChild) {
    document.body.removeChild(document.body.firstChild);
  }
  dispose = render(Component, document.body);
}

mount(App);

Application.run({
  create: () => document,
});

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  onHmrUpdate(async () => {
    try {
      const { App: NextApp } = await import('./app');
      if (NextApp) {
        mount(NextApp);
      }
    } catch (err) {
      console.error('[ns-react-hmr] update error:', err);
    }
  }, 'react-root');
}
