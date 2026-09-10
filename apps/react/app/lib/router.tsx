import React, { createContext, useContext, useSyncExternalStore } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { createRouter, getPagePath } from '@nanostores/router';
import { Application } from '@nativescript/core';

export type RouteHeader =
  | ReactNode
  | ComponentType<any>
  | ((ctx: NativeScriptPageActionBarContext) => ReactNode);

export type RouteBottomNavigation =
  | ReactNode
  | ComponentType<any>
  | ((ctx: NativeScriptPageActionBarContext) => ReactNode);

export interface RouteDefinition {
  path: string;
  component: ComponentType<any>;
  header?: RouteHeader;
  bottomNavigation?: RouteBottomNavigation;
  staticData?: {
    title?: string;
    showBottomNav?: boolean;
    [key: string]: any;
  };
}

export interface RouterOptions<TRoutes extends Record<string, RouteDefinition>> {
  routes: TRoutes;
  initialPath?: string;
}

export interface NavigateOptions {
  to?: string;
  params?: Record<string, string | number>;
  search?: Record<string, string | number>;
  replace?: boolean;
}

export interface NativeScriptPageActionBarContext {
  path: string;
  route: string;
  params: Record<string, string>;
  search: Record<string, string>;
  staticData?: Record<string, any>;
  title?: string;
}

export interface NativeScriptRouter<TRoutes extends Record<string, RouteDefinition> = Record<string, RouteDefinition>> {
  $store: any;
  routes: TRoutes;
  get current(): any;
  navigate(toOrOptions: string | NavigateOptions, options?: NavigateOptions): void;
  back(fallbackTo?: string): boolean;
  canGoBack(): boolean;
  history: {
    canGoBack(): boolean;
    back(): boolean;
    get stack(): string[];
  };
  subscribe(callback: () => void): () => void;
}

/**
 * Creates a Nano Stores router instance configured for NativeScript.
 */
export function createNativeScriptRouter<TRoutes extends Record<string, RouteDefinition>>(
  options: RouterOptions<TRoutes>
): NativeScriptRouter<TRoutes> {
  const routePatterns: Record<string, string> = {};
  for (const [key, def] of Object.entries(options.routes)) {
    routePatterns[key] = def.path;
  }

  const $store = createRouter(routePatterns);

  const historyStack: string[] = [options.initialPath ?? '/'];
  let isGoingBack = false;

  const originalOpen = $store.open.bind($store);

  $store.open = (path: string, redirect?: boolean) => {
    if (isGoingBack) {
      return originalOpen(path, true);
    }
    if (redirect) {
      if (historyStack.length > 0) {
        historyStack[historyStack.length - 1] = path;
      } else {
        historyStack.push(path);
      }
    } else {
      const current = historyStack[historyStack.length - 1];
      if (current !== path) {
        historyStack.push(path);
      }
    }
    return originalOpen(path, redirect);
  };

  if (options.initialPath && options.initialPath !== '/') {
    $store.open(options.initialPath, true);
  }

  const router: NativeScriptRouter<TRoutes> = {
    $store,
    routes: options.routes,
    get current() {
      return $store.get();
    },
    navigate(toOrOptions: string | NavigateOptions, opts?: NavigateOptions) {
      if (typeof toOrOptions === 'string') {
        const replace = opts?.replace;
        if (toOrOptions === '/feed') {
          $store.open('/', replace);
          return;
        }
        if (toOrOptions in options.routes) {
          $store.open(options.routes[toOrOptions].path, replace);
          return;
        }
        $store.open(toOrOptions, replace);
      } else {
        const { to, params, search, replace } = toOrOptions;
        if (!to) return;
        if (params || search) {
          if (to in options.routes) {
            const path = getPagePath($store, to as any, params as any, search as any);
            $store.open(path, replace);
            return;
          }
          let resolved = to;
          if (params) {
            for (const [k, v] of Object.entries(params)) {
              resolved = resolved.replace(`:${k}?`, String(v)).replace(`:${k}`, String(v));
            }
          }
          resolved = resolved.replace(/\/:[^/]+\?/g, '');
          if (search) {
            const sp = new URLSearchParams(search as any).toString();
            if (sp) resolved += '?' + sp;
          }
          $store.open(resolved, replace);
        } else {
          if (to === '/feed') {
            $store.open('/', replace);
            return;
          }
          if (to in options.routes) {
            $store.open(options.routes[to].path, replace);
            return;
          }
          $store.open(to, replace);
        }
      }
    },
    back(fallbackTo: string = '/') {
      if (historyStack.length > 1) {
        historyStack.pop();
        const prev = historyStack[historyStack.length - 1];
        isGoingBack = true;
        try {
          originalOpen(prev, true);
        } finally {
          isGoingBack = false;
        }
        return true;
      }
      if (fallbackTo) {
        $store.open(fallbackTo, true);
        return true;
      }
      return false;
    },
    canGoBack() {
      return historyStack.length > 1;
    },
    history: {
      canGoBack() {
        return historyStack.length > 1;
      },
      back() {
        return router.back();
      },
      get stack() {
        return [...historyStack];
      },
    },
    subscribe(callback: () => void) {
      return $store.listen(callback);
    },
  };

  // Android hardware back button listener
  if (Application.android) {
    Application.android.on('activityBackPressed', (args: any) => {
      if (router.canGoBack()) {
        args.cancel = true;
        router.back();
      }
    });
  }

  return router;
}

const RouterContext = createContext<NativeScriptRouter<any> | null>(null);

export interface NativeScriptRouterProviderProps {
  router: NativeScriptRouter<any>;
  actionBar?: (ctx: NativeScriptPageActionBarContext) => ReactNode;
  bottomNavigation?: (ctx: NativeScriptPageActionBarContext) => ReactNode;
}

/**
 * Provider component that renders the current route, optional action bar, and optional bottom navigation.
 * Matches the pattern used in @nativescript/tanstack-router/react.
 */
export function NativeScriptRouterProvider({
  router,
  actionBar,
  bottomNavigation,
}: NativeScriptRouterProviderProps) {
  const current = useSyncExternalStore(
    router.subscribe,
    () => router.current,
    () => router.current
  );

  const routeKey = current?.route;
  const routeDef = routeKey ? router.routes[routeKey] : undefined;
  const Component = routeDef?.component;

  const actionBarContext: NativeScriptPageActionBarContext = {
    path: current?.path ?? '/',
    route: routeKey ?? '',
    params: current?.params ?? {},
    search: current?.search ?? {},
    staticData: routeDef?.staticData,
    title: routeDef?.staticData?.title ?? '',
  };

  const renderActionBar = () => {
    if (actionBar) {
      return actionBar(actionBarContext);
    }
    const header = routeDef?.header;
    if (!header) {
      return null;
    }
    if (React.isValidElement(header)) {
      return header.key ? header : React.cloneElement(header, { key: routeKey });
    }
    if (typeof header === 'function') {
      return React.createElement(header as ComponentType<any>, {
        key: routeKey,
        ...actionBarContext,
      });
    }
    return null;
  };

  const renderBottomNavigation = () => {
    if (bottomNavigation) {
      return bottomNavigation(actionBarContext);
    }
    const bottomNav = routeDef?.bottomNavigation;
    if (!bottomNav) {
      return null;
    }
    if (React.isValidElement(bottomNav)) {
      return bottomNav.key ? bottomNav : React.cloneElement(bottomNav, { key: routeKey });
    }
    if (typeof bottomNav === 'function') {
      return React.createElement(bottomNav as ComponentType<any>, {
        key: routeKey,
        ...actionBarContext,
      });
    }
    return null;
  };

  const bottomNavElement = renderBottomNavigation();

  return (
    <RouterContext.Provider value={router}>
      {renderActionBar()}
      <gridlayout rows={bottomNavElement ? '*, auto' : '*'} height="100%">
        <gridlayout row="0">
          {Component ? <Component /> : null}
        </gridlayout>
        {bottomNavElement && (
          <gridlayout row="1">
            {bottomNavElement}
          </gridlayout>
        )}
      </gridlayout>
    </RouterContext.Provider>
  );
}

export function useRouter(): NativeScriptRouter<any> {
  const router = useContext(RouterContext);
  if (!router) {
    throw new Error('useRouter must be used within a NativeScriptRouterProvider');
  }
  return router;
}

export function useRoute(): NativeScriptPageActionBarContext {
  const router = useRouter();
  const current = useSyncExternalStore(
    router.subscribe,
    () => router.current,
    () => router.current
  );
  const routeKey = current?.route;
  const routeDef = routeKey ? router.routes[routeKey] : undefined;

  return {
    path: current?.path ?? '/',
    route: routeKey ?? '',
    params: (current?.params ?? {}) as Record<string, string>,
    search: (current?.search ?? {}) as Record<string, string>,
    staticData: routeDef?.staticData,
    title: routeDef?.staticData?.title ?? '',
  };
}

export function useParams<T = Record<string, string>>(): T {
  const { params } = useRoute();
  return params as unknown as T;
}

export function useNavigate() {
  const router = useRouter();
  return router.navigate.bind(router);
}

export interface LinkProps {
  to?: string;
  params?: Record<string, string | number>;
  search?: Record<string, string | number>;
  hash?: string;
  replace?: boolean;
  back?: boolean;
  fallbackTo?: string;
  onTap?: (args?: any) => boolean | void;
  className?: string;
  class?: string;
  children?: ReactNode;
  [key: string]: unknown;
}

/**
 * Native replacement for router Link.
 * Tap event navigates via router.navigate or router.back.
 */
export function Link({
  to,
  params,
  search,
  replace,
  back,
  fallbackTo = '/',
  onTap,
  className,
  class: classProp,
  children,
  ...rest
}: LinkProps) {
  const router = useRouter();

  const handleTap = (args?: any) => {
    if (onTap) {
      const res = onTap(args);
      if (res === false) return;
    }
    if (back) {
      router.back(fallbackTo ?? to ?? '/');
      return;
    }
    if (to) {
      router.navigate({ to, params, search, replace });
    }
  };

  if (React.isValidElement(children)) {
    const child = children as React.ReactElement<any>;
    const childOnTap = child.props?.onTap;
    const resolvedClassName = className ?? classProp;
    const combinedClassName = [resolvedClassName, child.props?.className]
      .filter(Boolean)
      .join(' ') || undefined;

    return React.cloneElement(child, {
      ...rest,
      ...child.props,
      ...(combinedClassName ? { className: combinedClassName } : {}),
      onTap: (args: any) => {
        if (childOnTap) {
          const res = childOnTap(args);
          if (res === false) return;
        }
        handleTap(args);
      },
    });
  }

  return (
    <contentview
      className={className ?? classProp}
      onTap={handleTap}
      {...rest}
    >
      {children}
    </contentview>
  );
}
