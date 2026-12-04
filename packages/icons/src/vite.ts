import type { Plugin, PluginOption } from 'vite';
import Icons from 'unplugin-icons/vite';
import { FileSystemIconLoader } from 'unplugin-icons/loaders';

function normalizeColors(svg: string): string {
  return svg
    .replace(/fill="(?!(?:none|transparent)")[^"]*"/gi, 'fill="currentColor"')
    .replace(/stroke="(?!(?:none|transparent)")[^"]*"/gi, 'stroke="currentColor"')
    .replace(/fill='(?!(?:none|transparent)')[^']*'/gi, "fill='currentColor'")
    .replace(/stroke='(?!(?:none|transparent)')[^']*'/gi, "stroke='currentColor'");
}

function escapeTemplateLiteral(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$/g, '\\$');
}

const compile = (svg: string, framework: 'react' | 'solid'): string => {
  const normalized = normalizeColors(svg);
  const escaped = escapeTemplateLiteral(normalized);

  if (framework === 'solid') {
    return `\
import { createElement, spread, mergeProps } from "@nativescript-community/solid-js";

const src = \`${escaped}\`;

export default function NsIcon(props) {
  const view = createElement("svgview");
  spread(view, mergeProps({ src, width: 24, height: 24, stretch: "aspectFit" }, props));
  return view;
}
`;
  }

  return `\
import React from "react";

const src = \`${escaped}\`;

export default function NsIcon({ width = 24, height = 24, stretch = "aspectFit", className, style, ...rest }) {
  return React.createElement("svgview", { src, width, height, stretch, className, style, ...rest });
}
`;
};

function nativeScriptIconsHmrMiddleware(): Plugin {
  return {
    name: 'nativescript-icons-hmr-middleware',
    configureServer(server) {
      (server.middlewares.stack as any[]).unshift({
        route: '',
        handle: (req: any, res: any, next: any) => {
          const url = req.originalUrl || req.url || '';
          if (!url.startsWith('/ns/m')) {
            return next();
          }

          const originalEnd = res.end;
          let chunks: Buffer[] = [];

          res.write = function (chunk: any, ..._args: any[]) {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            return true;
          };

          res.end = function (chunk: any, ...args: any[]) {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            const body = Buffer.concat(chunks).toString('utf8');

            if (body.includes('~icons/')) {
              const host = req.headers.host || '127.0.0.1:5173';
              const origin = `http://${host}`;
              const rewritten = body.replace(
                /(from\s+['"])~icons\/([^'"]+)(['"])/g,
                `$1${origin}/ns/m/@id/~icons/$2$3`,
              );
              res.setHeader('Content-Length', Buffer.byteLength(rewritten));
              return originalEnd.call(this, rewritten, ...args);
            }

            return originalEnd.call(this, body, ...args);
          };

          next();
        },
      });
    },
  };
}

export function nativeScriptIcons(
  collections: Record<string, string>,
  options: { framework?: 'react' | 'solid' } = {},
): PluginOption[] {
  return [
    Icons({
      compiler: {
        compiler: (svg: string) => compile(svg, options.framework ?? 'react'),
        extension: '.js',
      },
      customCollections: Object.fromEntries(
        Object.entries(collections).map(([name, directory]) => [
          name,
          FileSystemIconLoader(directory),
        ]),
      ),
    }),
    nativeScriptIconsHmrMiddleware(),
  ];
}

