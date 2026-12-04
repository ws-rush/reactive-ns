<p align='center'>
  <img src='https://api.iconify.design/carbon:chart-radar.svg?color=%23939598' alt='Reactive-ns - NativeScript with React 19 and Vite' width='80'/>
</p>

<p align='center'>
Building mobile apps with <b>Reactive-ns</b><br>
An opinionated NativeScript + React 19 starter template powered by Vite.
</p>

<br>

## Screenshots

| Feed & Filters | Story Details | Comments Sheet Modal | Settings |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/feed.png" width="220" alt="Feed & Filters" /> | <img src="./screenshots/details.png" width="220" alt="Story Details" /> | <img src="./screenshots/comments_sheet.png" width="220" alt="Comments Sheet Modal" /> | <img src="./screenshots/settings.png" width="220" alt="Settings & Preferences" /> |

<br>

## Features

- ⚡️ [React 19](https://react.dev/), [NativeScript 9](https://nativescript.org/), [Vite](https://github.com/vitejs/vite), [pnpm](https://pnpm.io/) - modern native mobile development powered by lightning-fast Vite bundler

- 🔄 [@nativescript-community/react](https://github.com/nativescript-community/react) & [DOMiNATIVE](https://github.com/DOMiNATIVE/dominative) - native DOM document implementation bridging React 19 reconciler to NativeScript view tree

- 🎨 [Tailwind CSS v4](https://tailwindcss.com/) - utility-first styling with `@nativescript/tailwind` for styling native mobile components

- 😃 [unplugin-icons](https://github.com/unplugin/unplugin-icons) & [@nativescript-community/ui-svg](https://github.com/nativescript-community/ui-svg) - on-demand vector icons with custom SVG compiler and dev-server HTTP loader bridge

- 🔤 [Self-hosted fonts](https://github.com/IBM/plex)

- 🛠️ [mise](https://mise.jdx.dev/) toolchain - pre-configured Android SDK, Java 17, and emulator commands

- 🦾 TypeScript - fully typed components, custom JSX intrinsic elements, and NativeScript definitions

- 🧪 [Vitest](https://vitest.dev/) - fast unit testing, available through `pnpm react test`

- 🤖 Agent-ready - comprehensive [AGENTS.md](./AGENTS.md) context and built-in NativeScript skills for AI coding assistants

<br>

## Try it now!

> Reactive-ns requires Node >=20.x, pnpm >=10.x, and NativeScript environment setup.

### Clone to local

```bash
git clone https://github.com/ws-rush/reactive-ns.git
cd reactive-ns
pnpm install
```

### Development

Run the app on an Android device or emulator:

```bash
pnpm react ns run android
```

Run on iOS (macOS required):

```bash
pnpm react ns run ios
```

### Solid 2 template

A second starter lives in [`apps/solid`](./apps/solid/README.md), using Solid 2
with the React template's native layouts, Tailwind styles, fonts, and Vuesax icons.
NativeScript owns Frame and Page navigation. Requires Node >=22.12.

```bash
pnpm solid ns run android
pnpm solid ns run ios # macOS required
pnpm solid typecheck
pnpm solid test --run
```

### NativeScript commands

Use `pnpm react ns` to run NativeScript CLI commands for the React app:

| Command | Purpose |
| --- | --- |
| `pnpm react ns prepare android` | Sync native Android project files and install native dependencies. |
| `pnpm react ns run android` | Build, install, and launch the app on a connected device or emulator. |
| `pnpm react ns build android` | Create a production Android build without launching it. |
| `pnpm react ns debug android` | Launch the app with the NativeScript debugging tools attached. |
| `pnpm react ns clean` | Remove generated build artifacts before a fresh build. |

Replace `android` with `ios` on macOS where supported.

Run unit tests with `pnpm react test` (or `pnpm react test -- --run` for a single run).

### Android Toolchain with mise

If using [mise](https://mise.jdx.dev/) to manage your Android toolchain:

```bash
# Install toolchain
mise install

# List available emulators
mise exec -- emulator -list-avds

# Launch emulator
mise exec -- emulator -avd <your_avd_name>
```
