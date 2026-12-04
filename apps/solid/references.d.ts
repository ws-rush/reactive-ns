/// <reference types="vite/client" />
/// <reference types="@nativescript/types" />

// Solid's universal renderer uses native views, not the browser JSX runtime.
declare module 'solid-js/jsx-runtime' {
  export namespace JSX {
    type Element = import('solid-js').Element;
    interface ElementChildrenAttribute { children: unknown; }
    interface IntrinsicElements {
      [tag: string]: {
        [property: string]: any;
        children?: Element;
      };
    }
  }
}
