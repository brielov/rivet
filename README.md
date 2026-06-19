# rivet

A small TypeScript library for building HTML with plain functions. Targets a
simple SSR paradigm — when JSX is too much and template strings are too little.

## Install

rivet is not published to npm. Install it directly from GitHub and pin to a
tag:

```sh
bun add github:brielov/rivet#v0.1.0
```

You can also track `main`, but pinning to a tag is recommended:

```sh
bun add github:brielov/rivet
```

> Requires Bun. There is no Node fallback by design.

## Usage

```ts
import { a, div, p, render } from "rivet";

const layout = div({ class: ["foo", { active: true }] }, [
  p("Hello"),
  p({ id: "section-1" }, "World"),
  a({ href: "/foo" }),
]);

render(layout);
// <div class="foo active"><p>Hello</p><p id="section-1">World</p><a href="/foo"></a></div>
```

## API

| Symbol                             | Purpose                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| Tag helpers (`div`, `p`, `a`, ...) | Build an opaque `Html` value                                                   |
| `render(html)`                     | Final HTML string                                                              |
| `renderDocument(html)`             | `<!DOCTYPE html>` + the rendered string                                        |
| `isHtml(input)`                    | Type guard for `Html` values                                                   |
| `fragment(children)`               | Group children with no wrapper tag                                             |
| `comment(text)`                    | Build a sanitized HTML comment                                                 |
| `unsafeRaw(markup)`                | Trusted raw HTML; **not escaped**                                              |
| `customElement<Attrs>(name)`       | Typed builder for a web component (hyphenated name enforced at the type level) |
| `svg.*`                            | SVG element builders (namespace re-export)                                     |

Normal text and attribute values are escaped by default. `<script>` and `<style>`
string children are encoded so the HTML parser cannot leave the raw-text state.
Inline `style` values are validated against CSS-context injection (`;`, `{`,
`}`, control characters are rejected).

## Attributes and Children

Attributes are tag-specific where supported, with global support for common
attributes plus `aria-*` and `data-*`. Many enumerated attributes
(`loading`, `target`, `referrerpolicy`, `crossorigin`, `decoding`,
`fetchpriority`, `dir`, `inputmode`, `enterkeyhint`, `formmethod`, `enctype`,
etc.) are typed as string literal unions.

```ts
div();
div("text");
div({ id: "main" });
div({ id: "main" }, [p("one"), p("two")]);
div([p("one"), [p("two")]]);
fragment([p("one"), p("two")]);
```

Void tags reject children at compile time:

```ts
input({ type: "text" });
// input({ type: "text" }, "children"); // TypeScript error
```

The `class` attribute has built-in clsx-style handling:

```ts
div({
  class: ["base", ["nested"], { active: true, hidden: false }],
});
// <div class="base nested active"></div>
```

The `style` attribute accepts either a string or an object with camelCase,
kebab-case, vendor-prefixed kebab-case, and custom CSS properties:

```ts
div({
  style: {
    fontWeight: "bold",
    "--accent-color": "tomato",
    "-webkit-line-clamp": 2,
  },
});
// <div style="font-weight: bold; --accent-color: tomato; -webkit-line-clamp: 2"></div>
```

## SVG

```ts
import { svg } from "rivet";

svg.svg({ viewBox: "0 0 24 24", width: 24, height: 24 }, [
  svg.circle({ cx: 12, cy: 12, r: 10, fill: "tomato", "stroke-width": 2 }),
  svg.path({ d: "M2 2 L22 22", stroke: "black" }),
  svg.g({ transform: "translate(5,5)" }, [svg.rect({ x: 0, y: 0, width: 5, height: 5 })]),
]);
```

SVG elements use **wire-name** attribute keys (kebab-case where the
spec uses kebab — `"stroke-width"`, `"fill-opacity"`, `"font-size"` — and
camelCase where the spec uses camelCase — `viewBox`, `preserveAspectRatio`,
`gradientUnits`).

Empty SVG elements self-close (`<rect/>`); non-empty render as paired tags
(`<g>...</g>`).

Available: `svg`, `g`, `defs`, `symbol`, `use`, `view`, `marker`, `circle`,
`ellipse`, `line`, `path`, `polygon`, `polyline`, `rect`, `text`, `tspan`,
`textPath`, `image`, `foreignObject`, `linearGradient`, `radialGradient`,
`stop`, `pattern`, `mask`, `clipPath`, `title`, `desc`.

## Custom elements / web components

```ts
import { customElement, p, render } from "rivet";

const appCard = customElement<{ heading?: string; size?: "sm" | "lg" }>("app-card");

render(appCard({ heading: "Hi", size: "lg", id: "x" }, [p("body")]));
// <app-card heading="Hi" size="lg" id="x"><p>body</p></app-card>
```

The hyphen requirement on the element name is enforced **at the type level
only** (`\`${string}-${string}\``) — there is no runtime check. The supplied
attribute shape is merged with the global attributes (`id`, `class`, `style`,
`aria-_`, `data-_`, etc.).

## Documents and Comments

```ts
import { body, comment, h1, head, html, renderDocument, title } from "rivet";

renderDocument(html([head(title("Hi")), body([comment("hand-written"), h1("Hello")])]));
// <!DOCTYPE html><html><head><title>Hi</title></head><body><!--hand-written--><h1>Hello</h1></body></html>
```

`comment(text)` neutralizes `--` runs and any leading `>`/`->` or trailing `-`
so the output is always a valid HTML comment.

## Streaming output

`render()` is synchronous by design — the library produces a finalized string.
For large pages or naturally-iterable content, **build streaming yourself**
with a generator:

```ts
import { body, head, li, render, renderDocument, title } from "rivet";

async function* page(items: AsyncIterable<{ name: string }>) {
  // Send the document head immediately; the browser starts loading assets.
  yield "<!DOCTYPE html><html>";
  yield render(head(title("Big Page")));
  yield "<body><ul>";

  // Stream rows as they arrive.
  for await (const item of items) {
    yield render(li(item.name));
  }

  yield "</ul></body></html>";
}

// Use with any HTTP framework that accepts an AsyncIterable<string>.
return new Response(page(items), { headers: { "content-type": "text/html" } });
```

This pattern keeps memory bounded (each `render()` call produces and frees a
small string) and provides good TTFB without changing rivet's invariant
that an `Html` value is a finalized string.

## Runtime trust model

Validation happens **only at security boundaries** — anywhere user data lands
inside raw markup. Type-level constraints are not duplicated at runtime; if
you bypass the type system (`as any`), behaviour is undefined.

| Check                                              | Why                                                          |
| -------------------------------------------------- | ------------------------------------------------------------ |
| Text/attribute escape                              | Prevent HTML injection from string contents                  |
| `<script>`/`<style>` raw-text breakout escape      | Prevent parser breakout                                      |
| Style value validation (`;`, `{`, `}`, ctrl chars) | Prevent CSS-context declaration injection                    |
| Attribute name validation                          | Prevent attribute names from being written as raw markup XSS |
| Style property name validation                     | No type-level analog exists                                  |

Everything else (children type, attribute value type, void-tag children,
boolean children) is a static-only concern and is handled by TypeScript.

## Development

```bash
bun run typecheck
bun test
bun run lint
```
