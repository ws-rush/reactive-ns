declare module '~icons/*' {
  import type { Component } from 'solid-js';

  const Icon: Component<{
    width?: number | string;
    height?: number | string;
    stretch?: 'none' | 'fill' | 'aspectFit' | 'aspectFill';
    class?: string;
    style?: Record<string, unknown>;
    [key: string]: unknown;
  }>;
  export default Icon;
}
