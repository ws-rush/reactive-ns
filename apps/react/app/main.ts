import { Application } from '@nativescript/core';
import { document } from 'dominative';
import { render } from '@nativescript-community/react';
import { onHmrUpdate } from '@nativescript/vite/hmr/shared/runtime/hooks';
import { App } from './app';

let dispose: (() => void) | undefined;

function mount() {
  if (dispose) {
    try {
      dispose();
    } catch (_) {}
    dispose = undefined;
    try {
      while (document.body && document.body.firstChild) {
        document.body.removeChild(document.body.firstChild);
      }
    } catch (_) {}
  }
  if (document.body) {
    document.body.actionBarHidden = false;
  }
  dispose = render(App, document.body);
}

Application.run({
  create: () => {
    mount();
    return document;
  },
});

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  onHmrUpdate((payload: any) => {
    try {
      const changed: string[] = payload?.changedIds || [];
      console.log('[ns-react-hmr] files changed:', changed);
      mount();
    } catch (err) {
      console.error('[ns-react-hmr] update error:', err);
    }
  }, 'react-root');
}
