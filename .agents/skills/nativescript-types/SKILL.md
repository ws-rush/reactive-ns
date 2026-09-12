---
name: nativescript-types
description: Resolve and add @nativescript/types references for iOS frameworks and Android API levels
---

# nativescript-types

Help a NativeScript developer add the right native types to their project.

## When to use

Trigger this skill whenever the user asks to "add types for", "use", or "import" an Apple framework (Vision, ARKit, AVFoundation, …) or wants to target a specific Android API level.

## Catalog

The full set of supported entries is published at:

- https://types.nativescript.org/catalog.json — full JSON catalog (versions, iOS frameworks, Android API levels)
- https://types.nativescript.org/api/catalog?platform=ios&search=<term> — filtered slice
- https://types.nativescript.org/api/catalog?platform=android — Android API levels only

Each iOS framework entry carries:
- `name` — Apple framework name (e.g. "Vision")
- `reference` — the exact `/// <reference path="..." />` line to add
- `inDefault` — whether it ships in @nativescript/types by default (no edit needed)
- `docsUrl` — link to Apple's developer documentation

## Steps

1. Fetch `https://types.nativescript.org/api/catalog?platform=ios&search=<framework>` (URL-encode the term).
2. Find the matching entry by exact name (case-insensitive). If none, ask the user to disambiguate.
3. If `inDefault` is `true`, tell the user the types are already available — do not edit any files.
4. Otherwise, locate `references.d.ts` at the project root (create it if missing). Append the entry's `reference` line if it isn't already present.
5. Confirm with the user, citing the catalog entry's `docsUrl` so they can verify the framework.

For Android API overrides, fetch `https://types.nativescript.org/api/catalog?platform=android`, pick the entry matching the requested API level, and append its `reference` line in the same way.

## Don'ts

- Don't fabricate `/// <reference` paths — only use the exact `reference` field from the catalog.
- Don't add references for frameworks that don't appear in the catalog. Tell the user the framework isn't shipped by @nativescript/types.
- Don't replace an existing `references.d.ts`; append.
