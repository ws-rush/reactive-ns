---
name: nativescript-snippets
description: Find, read, and share NativeScript code snippets via snippets.nativescript.org. Use when you need a known-good NativeScript pattern, want to share a snippet you just wrote, or are searching for prior art on a NativeScript topic (UI, animation, permissions, iOS/Android APIs, plugins, etc).
when_to_use: |
  Use this skill any time the user is working on a NativeScript project and:
  - asks "how do I do X in NativeScript" — search snippets first before generating from scratch
  - just wrote a useful, reusable NativeScript snippet — offer to publish it
  - references a snippets.nativescript.org URL — fetch the snippet directly
---

# NativeScript Snippets

snippets.nativescript.org is a public, no-auth catalog of NativeScript code
snippets. Every snippet has a stable slug, a language, one or more categories,
and the original code. The API is JSON-over-HTTPS — no SDK or key needed.

Base URL: `https://snippets.nativescript.org`

## When to use this skill

- **Before writing a NativeScript helper from scratch**, check if a snippet
  already exists for the topic. Search by category (`ui`, `animation`,
  `permissions`, `ios`, `android`, etc.) or by keyword.
- **After helping the user solve something reusable** in NativeScript, offer
  to publish the snippet so the next person can find it. Always ask first.
- **When the user pastes a snippets.nativescript.org URL**, fetch the slug
  directly via `GET /api/snippets/{slug}`.

## Find snippets

```http
GET /api/snippets?category={token}&language={lang}&search={query}
```

All query params are optional and AND-composed. Pagination is cursor-based
(`?cursor=<created_at>`); the response includes `nextCursor` when more pages
are available.

**Example — most recent UI snippets:**

```bash
curl 'https://snippets.nativescript.org/api/snippets?category=ui&limit=10'
```

**Response shape:**

```json
{
  "items": [
    {
      "id": "...",
      "slug": "amber-circuit-7zk",
      "code": "import { ... } from '@nativescript/core' ...",
      "language": "typescript",
      "title": "Toggle device torch",
      "categories": ["camera", "ios", "android"],
      "createdAt": 1714152000000
    }
  ],
  "nextCursor": null
}
```

## Read a single snippet

```http
GET /api/snippets/{slug}
```

Returns the full snippet object, including the `code` field (max 32 KB).

```bash
curl 'https://snippets.nativescript.org/api/snippets/amber-circuit-7zk'
```

## Share a snippet

When the user wants to publish a snippet (and only with their consent), POST it:

```http
POST /api/snippets
Content-Type: application/json
```

```json
{
  "code": "import { Utils } from '@nativescript/core'\n...",
  "language": "typescript",
  "title": "Toggle device torch",
  "categories": ["camera", "ios", "android"],
  "background": "gradient-indigo",
  "padding": 48,
  "fontSize": 14,
  "windowChrome": true
}
```

**Required:**
- `code` — the snippet body (max 32 KB)
- `language` — one of: `typescript`, `javascript`, `angular`, `react`,
  `solid`, `svelte`, `vue`, `html`, `css`, `json`, `xml`
- `categories` — an array of 1–6 lowercase kebab-case tokens. Curated tokens:
  `ui`, `layout`, `animation`, `navigation`, `networking`, `storage`,
  `camera`, `sensors`, `permissions`, `ios`, `android`, `performance`,
  `forms`, `gestures`, `plugin`, `accessibility`, `theming`. Custom tokens
  are allowed (regex: `^[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?$`).

**Optional:** `title`, `background` (one of `gradient-indigo`,
`gradient-cyan`, `gradient-emerald`, `gradient-amber`, `slate`),
`padding` (16–96), `fontSize` (12–18), `windowChrome` (boolean).

**Response (202 Accepted):**

```json
{
  "slug": "amber-circuit-7zk",
  "editToken": "...",
  "status": "pending",
  "message": "Submitted for review. The snippet will appear publicly once an admin approves it."
}
```

> **Submissions are admin-reviewed.** A successful POST returns
> `202` with `status: "pending"`. The snippet is **not** in
> `GET /api/snippets` results yet and won't be discoverable via search
> until a maintainer approves it. Tell the user this directly — don't
> claim the snippet is "published" or "live". A typical message:
> *"Submitted to snippets.nativescript.org — it'll appear publicly once
> a maintainer approves it. Preview URL: https://snippets.nativescript.org/{slug}"*

The `editToken` is required to delete the snippet later, **and** to
preview it while it's pending — a fetch of `/api/snippets/{slug}`
without the token returns `404` for non-published rows. Save the token
somewhere durable on the user's machine. The website stores it in
`localStorage` per slug, so a CLI-submitted snippet won't be visible
or deletable from the website unless you also import the token.

**Edge cases:**
- If the same code body has already been submitted, the server returns
  `200` with `{ slug, status, duplicate: true }` and **no editToken** —
  point the user at the existing slug instead of submitting again.
- If the same code body was previously rejected by a maintainer, the
  server returns `409` with an error. Don't retry; surface the reason
  to the user.

## Delete a snippet

```http
DELETE /api/snippets/{slug}
x-edit-token: {token-from-publish-response}
```

Returns 204 on success, 403 if the token doesn't match.

## Example

### Find prior art before writing new code

> User: "Help me ask for camera permissions in NativeScript."

1. `GET /api/snippets?category=permissions&search=camera`
2. If the response has matches, summarize them and link the slugs (the URL
   pattern is `https://snippets.nativescript.org/{slug}`).
3. Only if no good match exists, generate fresh code — and offer to publish
   it once the user confirms it works.

### Share a useful snippet after solving a problem

> Assistant just wrote a working `toggleDeviceTorch` helper.

Ask: "This looks reusable — want me to submit it to
snippets.nativescript.org so other NativeScript devs can find it once a
maintainer approves it?"

If the user agrees:
1. `POST /api/snippets` with the code, `language: "typescript"`, and
   `categories: ["camera", "ios", "android"]`.
2. Expect a `202` response with `status: "pending"`. Save the returned
   `editToken` to a project-local file the user controls (e.g.
   `.nativescript-snippets-tokens.json`, gitignored).
3. Tell the user the snippet was **submitted for review** and share the
   preview URL: `https://snippets.nativescript.org/{slug}`. Make it
   clear the snippet won't show up in search until a maintainer approves
   it. Don't claim success any stronger than that.

## Conventions

- Submissions are admin-reviewed. New snippets land as `pending` and
  only appear in the public catalog after a maintainer approves them.
- Once approved, snippets are public and immutable until deleted by the
  token holder. Never include secrets in the code body.
- Pick the most specific 1–3 categories. Adding too many dilutes search
  quality.
- Prefer self-contained snippets — imports at the top, runnable as-is.
- Use the curated category tokens when one fits; only invent a new token
  when nothing in the curated list applies.
