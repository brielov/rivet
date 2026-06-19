# AGENTS.md

Guidance for agents working in this repository.

## Project

`rivet` is a small typed HTML builder for SSR.

The design goal is deliberately narrow:

- per-tag function builders for every HTML element (`div`, `p`, `a`, ...)
- `render(html)` produces a finalized string; that's the only string-producing API
- `renderDocument(html)` prepends `<!DOCTYPE html>`
- typed attribute shapes per element, plus a global shape (`aria-*`, `data-*`, etc.)
- an SVG namespace (`svg.*`) with wire-name attribute keys
- a `customElement<Attrs>(name)` factory for typed web components
- helpers: `fragment`, `comment`, `unsafeRaw`, `isHtml`
- no JSX, no template strings, no virtual DOM, no event handlers
- no runtime dependencies
- security validation only at boundaries (see Trust Model below)

## Runtime And APIs

This library is Bun-only **by distribution**, not by API. Source code uses zero
Bun- or Node-specific APIs and is pure TypeScript. Bun is required because:

- The library is installed via `bun add github:brielov/rivet#tag` and ships
  `.ts` source as the entrypoint. Only Bun executes that natively without a
  build step.
- There is no `dist/` and no plan to add one.

For repo-side scripts and tests, default to Bun:

- Use `bun` commands, not Node/npm/yarn/pnpm equivalents.
- Tests use `bun:test`.
- `Bun.env` over `process.env` if env access is ever needed.

Do not add runtime dependencies. The library is and remains zero-dep.

## Current Layout

- `src/index.ts`: public entry — element exports, `customElement`, `render`,
  `renderDocument`, `fragment`, `comment`, `unsafeRaw`, `isHtml`, type re-exports,
  and the `svg` namespace re-export.
- `src/types.ts`: foundational types (`Html`, `Builder`, `ChildInput`,
  `ClassValue`, `StyleValue`, `AttributeValue`, plus internal helpers
  `AttributeInput`, `Loose`, `VoidBuilder`, and the `HTML_SYMBOL` brand).
- `src/runtime.ts`: internal rendering machinery (escape, validate, build tags).
  Not part of the public API; consumers should never import from here.
- `src/attributes.ts`: per-element HTML attribute interfaces and the
  `ElementAttributes` lookup table.
- `src/svg.ts`: SVG attribute interfaces and SVG element builders.
- `tests/index.test.ts`: runtime tests (`bun:test`).
- `tests/type-tests.ts`: compile-only type assertions; checked by `tsc --noEmit`,
  never executed.

## Public API

Strict surface — only these names are re-exported from `src/index.ts`:

- **Values:** every HTML element builder, every SVG element builder under `svg.*`,
  `customElement`, `fragment`, `comment`, `unsafeRaw`, `render`, `renderDocument`,
  `isHtml`.
- **Types:** `Html`, `Builder`, `ChildInput`, `AttributeValue`, `ClassValue`,
  `StyleValue`, `AttributesFor`, `ElementAttributes`, `GlobalAttributes`.

`HTML_SYMBOL`, `AttributeInput`, `Loose`, `VoidBuilder`, `AttributeRecord`, and
`makeHtml` are intentionally not part of the public surface. Do not add them
back unless there is a concrete consumer need.

## Trust Model

Validation happens **only at security boundaries** — anywhere user data crosses
into raw markup. Type-level constraints are not duplicated at runtime; if a
caller bypasses the type system (`as any`), behaviour is undefined.

Runtime validation:

- Text and attribute values are escaped (`&`, `<`, `>`, `"`, `'`).
- `<script>` and `<style>` string children have closing-tag breakouts encoded
  (`</script` → `<\/script`) so the HTML parser cannot leave the raw-text state.
- Inline `style` values reject `;`, `{`, `}`, NUL, CR, LF, and FF to prevent
  CSS-context declaration injection.
- Attribute names are validated against the HTML attribute-name production.
- Style property names are validated (no type-level analog exists for object
  keys).

Everything else (children type, attribute value type, void-tag-rejects-children,
boolean child rejection, hyphenated custom-element names) is enforced **only**
in the type system.

The `Html` brand is a registered symbol (`Symbol.for("rivet.Html")`) on a
single-property object. This is deliberate: it gives `isHtml` real runtime
distinguishability between trusted HTML and arbitrary strings, at the cost of
one tiny allocation per tag.

## Behavioral Rules

Preserve these unless the user explicitly changes the product direction:

- `render()` is synchronous and produces a finalized string. No async, no
  iterables, no streams.
- An `Html` value is opaque; the only way out is `render()` or `renderDocument()`.
- Void elements (`br`, `img`, `input`, ...) reject children at the type level
  and render with no closing tag.
- SVG elements self-close when empty (`<rect/>`); paired tags otherwise.
- Boolean HTML attributes (the `BOOLEAN_ATTRIBUTES` set in `runtime.ts`) render
  bare when `true`, are omitted when `false`.
- Non-boolean attributes given a boolean value render as `name="true"` /
  `name="false"`.
- `null` and `undefined` attribute values are omitted.
- `null`, `undefined`, and `false` children are skipped. `true` is not a valid
  child (type error).
- The `class` attribute supports clsx-style input (string, number, array,
  object). Falsy entries drop.
- The `style` attribute accepts a string or an object with camelCase,
  kebab-case, vendor-prefixed kebab-case, and CSS custom properties.
- Inherited (prototype-chain) properties on attribute, class, and style objects
  are not iterated.

## Adding HTML attributes

Modern attributes are welcome when they are stable WHATWG HTML and shipped in
at least one major browser. Skip experimental/origin-trial features.

When adding an attribute:

1. Put it on the most specific interface (per-element, then `MediaAttributes` /
   `AudioVideoAttributes`, then `GlobalAttributes`).
2. Use the type aliases at the top of `attributes.ts` (`B`, `S`, `SN`,
   `Loose<...>`) for consistency.
3. If it is a boolean attribute by spec (presence = true), add its name to
   `BOOLEAN_ATTRIBUTES` in `runtime.ts`. Otherwise it will render as
   `name="true"`/`name="false"`, which is wrong for boolean attrs.
4. Add a runtime test in `tests/index.test.ts`.

## Quality Bar

Keep changes small and boring.

- Do not add runtime dependencies.
- Do not add a build step. Source is the published artifact.
- Do not introduce framework-style abstractions (no virtual DOM, no diffing,
  no reactive primitives, no event handlers).
- Do not add Node fallbacks.
- Do not duplicate type-level constraints at runtime unless they protect a
  security boundary.
- Keep files ASCII unless there is a clear reason otherwise.

## Verification

Run these before handing work back when code changes:

```sh
bun test
bun run typecheck
bun run lint
```
