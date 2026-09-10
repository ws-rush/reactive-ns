import { defineConfig, mergeConfig } from 'vite';
import { reactConfig } from '@nativescript/vite/react';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import Icons from 'unplugin-icons/vite';
import { FileSystemIconLoader } from 'unplugin-icons/loaders';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Replace hardcoded colors in SVG with `currentColor`.
 * Preserves `fill="none"` and `stroke="none"`.
 */
function normalizeColors(svg: string): string {
  return svg
    .replace(/fill="(?!(?:none|transparent)")[^"]*"/gi, 'fill="currentColor"')
    .replace(/stroke="(?!(?:none|transparent)")[^"]*"/gi, 'stroke="currentColor"')
    .replace(/fill='(?!(?:none|transparent)')[^']*'/gi, "fill='currentColor'")
    .replace(/stroke='(?!(?:none|transparent)')[^']*'/gi, "stroke='currentColor'");
}

/** Escape a string for safe embedding inside a JS template literal. */
function escapeTemplateLiteral(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$/g, '\\$');
}

/**
 * Custom unplugin-icons compiler for NativeScript SVGView.
 */
const compile = (
  svg: string,
  _collection: string,
  _icon: string,
  _options: Record<string, any>,
): string => {
  const normalized = normalizeColors(svg);
  const escaped = escapeTemplateLiteral(normalized);

  return `\
import React from "react";

const src = \`${escaped}\`;

export default function NsIcon({ width = 24, height = 24, stretch = "aspectFit", className, style, ...rest }) {
  return React.createElement("svgview", { src, width, height, stretch, className, style, ...rest });
}
`;
};

/**
 * On-device HTTP loader bridge for virtual icon modules in dev/HMR mode.
 * Rewrites `from "~icons/..."` in `/ns/m/*` responses to absolute dev-server URLs
 * so the on-device HTTP loader fetches the icon from Vite rather than looking
 * for a local filesystem file on the device.
 */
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
          const originalWrite = res.write;
          let chunks: Buffer[] = [];

          res.write = function (chunk: any, ...args: any[]) {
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
                `$1${origin}/ns/m/@id/~icons/$2$3`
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

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';
  const reactDir = path.dirname(require.resolve('react/package.json'));
  const reactDomDir = path.dirname(require.resolve('react-dom/package.json'));
  const reactTarget = path.resolve(
    reactDir,
    isDev ? 'cjs/react.development.js' : 'cjs/react.production.js'
  );
  const reactDomTarget = path.resolve(
    reactDomDir,
    isDev ? 'cjs/react-dom.development.js' : 'cjs/react-dom.production.js'
  );

  return mergeConfig(reactConfig({ mode }), {
    plugins: [
      Icons({
        compiler: {
          compiler: compile,
          extension: '.js',
        },
        customCollections: {
          'vuesax-linear': FileSystemIconLoader(
            path.resolve(__dirname, 'app/assets/icons/vuesax/linear')
          ),
          'vuesax-bold': FileSystemIconLoader(
            path.resolve(__dirname, 'app/assets/icons/vuesax/bold')
          ),
        },
      }),
      nativeScriptIconsHmrMiddleware(),
    ],
    resolve: {
      alias: [
        { find: /^react$/, replacement: reactTarget },
        { find: /^react-dom$/, replacement: reactDomTarget },
      ],
    },
  });
});

