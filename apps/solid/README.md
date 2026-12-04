# Solid template

Solid 2 and NativeScript 9, built with Vite. Node >=22.12 and the NativeScript platform toolchain are required.

The demo ports the React template's native layouts, Tailwind styles, IBM Plex Sans Arabic fonts, and Vuesax SVG icons. It includes Feed filters and favorites, primitive search, Details with an expandable comments sheet, Settings, and Account. Demo edits stay in memory.

## Run the app

From the repository root:

```sh
pnpm install
pnpm solid ns run android
pnpm solid ns run ios # macOS only
pnpm solid typecheck
pnpm solid test --run
```

## Native navigation

NativeScript owns the Frame, transitions, hardware Back button, and back stack. There is no web router.

```ts
import { Frame } from '@nativescript/core';

Frame.topmost()?.navigate({
  moduleName: 'screens/details',
  context: { id: 2 },
});
Frame.topmost()?.goBack();
```

Add a default-exported Solid component under `app/screens/**/*.tsx` that returns exactly one synchronous `<page>` root. The renderer's `registerScreen(moduleName, module)` registers a native `createPage()` factory and returns that same Page to NativeScript. Pass an actual native module name such as `screens/details`, not a glob path. Page properties, refs, and native events belong on the screen's `<page>`. Put its ActionBar and content inside it. Keep the root Page stable for the screen's lifetime. Unresolved lazy roots and multiple roots are not supported.

```tsx
import type { ScreenProps } from '@nativescript-community/solid-js';

export default function Example(props: ScreenProps) {
  return (
    <page actionBarHidden={false}>
      <actionbar title="Example" />
      <stacklayout>
        <label text={`Item ${String(props.context().id ?? '')}`} />
      </stacklayout>
    </page>
  );
}
```

The app discovers screen modules, creates the root Frame, calls `setupNavigation(frame)` from `@nativescript-community/solid-js`, and chooses the initial route. Setup observes native navigation and application exit. It supports one active root Frame, not nested Frames. Repeated setup for the same Frame returns the same idempotent teardown. Call teardown to remove listeners and dispose all retained and queued screens before setting up another Frame.

Read `props.context()` reactively. NativeScript supplies context during `navigatingTo`, after the page factory runs. Back-stack screens keep their Solid owners until NativeScript removes them. HMR replaces the visible page without clearing the back stack. It resets the visible screen's local state. The app keeps its Vite HMR hook and calls the renderer's `refreshCurrentScreen(frame)`.

Navigation runtime and declarations are supplied by the persistent `@nativescript-community/solid-js@2.0.1` patch in `patches/`. Keep renderer changes in that patch rather than editing only `node_modules`.

## Native controls and styling

Use Core elements such as `gridlayout`, `stacklayout`, and `textfield`. Use `class` for Tailwind utilities and direct native events such as `on:tap`, `on:textChange`, and `on:checkedChange`.

Use ordinary event handlers to update signals:

```tsx
<textfield text={name()} on:textChange={(event: { value: string }) => setName(event.value)} />
<switch checked={enabled()} on:checkedChange={(event: { value: boolean }) => setEnabled(event.value)} />
```

The patched renderer runs native event handlers outside Solid ownership and tracking, so synchronous binding echoes can safely call signal setters. Programmatic native change events still reach handlers. The renderer does not filter equal values or defer callbacks.

`app/lib/svg.ts` registers SVGView and resolves SVG `currentColor` against the native CSS color. The workspace icon compiler emits Solid components with reactive prop forwarding. React remains its default output.

The Vite config uses `@nativescript/vite/base` with `@solidjs/babel-plugin` in universal mode. The bundled Solid preset targets Solid 1. Exact client aliases for Solid 2, signals, and universal prevent resolution to server builds.

## Check the Android UI

Install both apps on the same 1080x2400 Android emulator. Run these commands from the repository root:

```sh
python3 apps/solid/scripts/parity.py capture org.nativescript.reactivens /tmp/parity-react
python3 apps/solid/scripts/parity.py capture org.nativescript.reactivens.solid /tmp/parity-solid
python3 apps/solid/scripts/parity.py compare /tmp/parity-react /tmp/parity-solid /tmp/parity-diff
```

Capture checks navigation, filtering, comments, themes, and account feedback. Capture and comparison require Pillow. Comparison excludes the Android status and navigation bars. Any differing app pixel fails the comparison. A failed reference capture blocks a visual parity verdict.
