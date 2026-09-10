import './lib/svg';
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

try {
  Application.run({
    create: () => {
      mount();
      return document;
    },
  });
} catch (_) {}

import { router } from './router';

const screenModules = import.meta.glob('./screens/**/*.{tsx,ts,jsx,js}');

async function loadScreenModule(screenName: string, changedId?: string) {
  // 1. Try finding by matching changedId or screenName in import.meta.glob
  for (const [pattern, loader] of Object.entries(screenModules)) {
    const normalizedPattern = pattern.replace(/^\.\//, ''); // 'screens/details.tsx'
    if (
      (changedId && (changedId.endsWith(normalizedPattern) || changedId.includes(normalizedPattern.replace(/\.[^.]+$/, '')))) ||
      pattern.toLowerCase().includes(`/screens/${screenName.toLowerCase()}.`)
    ) {
      return await (loader as () => Promise<any>)();
    }
  }

  // 2. Fallback: dynamic import by relative specifier
  try {
    return await import(`./screens/${screenName}.tsx`);
  } catch (err) {
    console.warn(`[ns-react-hmr] dynamic import failed for screen ${screenName}:`, err);
    return null;
  }
}

function resolveScreenComponent(mod: any, screenName: string) {
  if (!mod) return null;
  if (typeof mod.default === 'function') {
    return mod.default;
  }
  if (typeof mod[screenName] === 'function') {
    return mod[screenName];
  }
  const pascal = screenName.charAt(0).toUpperCase() + screenName.slice(1);
  if (typeof mod[pascal] === 'function') {
    return mod[pascal];
  }
  for (const key of Object.keys(mod)) {
    if (key.toLowerCase() === screenName.toLowerCase() && typeof mod[key] === 'function') {
      return mod[key];
    }
  }
  for (const key of Object.keys(mod)) {
    if (/^[A-Z]/.test(key) && typeof mod[key] === 'function') {
      return mod[key];
    }
  }
  return null;
}

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  onHmrUpdate(async (payload: any) => {
    try {
      const changed: string[] = payload?.changedIds || [];
      console.log('[ns-react-hmr] files changed:', changed);

      for (const id of changed) {
        const match = id.match(/screens\/([a-zA-Z0-9_-]+)/);
        if (match) {
          const screenName = match[1];
          console.log(`[ns-react-hmr] reloading screen: ${screenName}`);
          try {
            const mod = await loadScreenModule(screenName, id);
            if (mod) {
              const comp = resolveScreenComponent(mod, screenName);
              const routeKey = Object.keys(router.routes).find(
                (key) => key.toLowerCase() === screenName.toLowerCase()
              );
              if (comp && routeKey && router.routes[routeKey]) {
                router.routes[routeKey].component = comp;
                console.log(`[ns-react-hmr] successfully updated router.routes.${routeKey}.component`);
              } else {
                console.warn(`[ns-react-hmr] could not resolve component for route '${screenName}' in mod:`, Object.keys(mod));
              }
            }
          } catch (err) {
            console.error(`[ns-react-hmr] failed to reload screen ${screenName}:`, err);
          }
        }
      }

      mount();
    } catch (err) {
      console.error('[ns-react-hmr] update error:', err);
    }
  }, 'react-root');
}
