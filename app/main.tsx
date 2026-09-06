import { Application } from '@nativescript/core';
import { render } from '@nativescript-community/react';
import { document } from 'dominative';
import { onHmrUpdate } from '@nativescript/vite/hmr/shared/runtime/hooks';
import { App } from './App';

document.body.actionBarHidden = false;

let dispose: (() => void) | undefined;

function mount(Component: any) {
  try {
    dispose?.();
  } catch {}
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
      const { App: NextApp } = await import('./App');
      if (NextApp) {
        mount(NextApp);
      }
    } catch (err) {
      console.error('[ns-react-hmr] update error:', err);
    }
  }, 'react-root');
}
