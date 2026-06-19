import { describe, expect, test } from "bun:test";
import {
  a,
  br,
  body,
  button,
  comment,
  customElement,
  dialog,
  div,
  fragment,
  head,
  type Html,
  html,
  img,
  input,
  isHtml,
  link,
  meta,
  p,
  render,
  renderDocument,
  script,
  span,
  style,
  svg,
  template,
  title,
  unsafeRaw,
  video,
} from "../src/index";
import { HTML_SYMBOL } from "../src/types";

describe("rivet", () => {
  test("builds html with optional attributes and children", () => {
    const layout = div({ class: "foo" }, [
      p("Hello"),
      p({ id: "section-1" }, "World"),
      a({ href: "/foo" }),
    ]);

    expect(render(layout)).toBe(
      '<div class="foo"><p>Hello</p><p id="section-1">World</p><a href="/foo"></a></div>',
    );
    expect(render(div())).toBe("<div></div>");
    expect(render(p("Hello"))).toBe("<p>Hello</p>");
  });

  test("escapes normal text and attribute values", () => {
    const href = '/search?q=<x>&name="brielov"\'';

    expect(render(p('Hello <World> & "friends"'))).toBe(
      '<p>Hello &lt;World&gt; &amp; "friends"</p>',
    );
    expect(render(a({ href }, "link"))).toBe(
      '<a href="/search?q=&lt;x&gt;&amp;name=&quot;brielov&quot;&#39;">link</a>',
    );
  });

  test("renders boolean and omitted attributes", () => {
    expect(
      render(
        input({
          type: "text",
          disabled: true,
          required: false,
          value: null,
          name: undefined,
        }),
      ),
    ).toBe('<input type="text" disabled>');
  });

  test("serializes booleans as strings for non-boolean attributes", () => {
    expect(
      render(
        div({
          contenteditable: false,
          draggable: true,
          "aria-expanded": false,
          "data-active": true,
        }),
      ),
    ).toBe(
      '<div contenteditable="false" draggable="true" aria-expanded="false" data-active="true"></div>',
    );
  });

  test("supports overloaded boolean attributes", () => {
    expect(render(a({ download: true, href: "/report.pdf" }))).toBe(
      '<a download href="/report.pdf"></a>',
    );
    expect(render(a({ download: false, href: "/report.pdf" }))).toBe('<a href="/report.pdf"></a>');
    expect(render(a({ download: "report.pdf", href: "/report.pdf" }))).toBe(
      '<a download="report.pdf" href="/report.pdf"></a>',
    );
  });

  test("serializes object style attributes", () => {
    expect(
      render(
        div({
          style: {
            fontWeight: "bold",
            "--accent-color": "tomato",
            msTransition: "opacity 150ms",
            opacity: 0,
            color: null,
          },
        }),
      ),
    ).toBe(
      '<div style="font-weight: bold; --accent-color: tomato; -ms-transition: opacity 150ms; opacity: 0"></div>',
    );
  });

  test("handles class with built-in clsx-style behavior", () => {
    expect(
      render(
        div({
          class: [
            "base",
            ["nested", null, undefined, false, ["deep"]],
            { active: true, hidden: false, one: 1, zero: 0 },
            1,
            0,
          ],
        }),
      ),
    ).toBe('<div class="base nested deep active one 1"></div>');
  });

  test("ignores nullable and false children", () => {
    expect(render(div(["a", null, false, undefined, span("b")]))).toBe(
      "<div>a<span>b</span></div>",
    );
  });

  test("flattens nested child arrays", () => {
    expect(render(div([span("a"), [span("b"), ["c"]]]))).toBe(
      "<div><span>a</span><span>b</span>c</div>",
    );
  });

  test("renders fragments without a wrapper", () => {
    expect(render(fragment([p("one"), [p("two")]]))).toBe("<p>one</p><p>two</p>");
  });

  test("supports explicit unsafe raw html", () => {
    expect(render(div(unsafeRaw("<span>Raw</span>")))).toBe("<div><span>Raw</span></div>");
    expect(render(div("<span>Escaped</span>"))).toBe("<div>&lt;span&gt;Escaped&lt;/span&gt;</div>");
  });

  test("serializes script and style raw text without closing-tag breakouts", () => {
    expect(render(script("if (a < b) console.log('</script>');"))).toBe(
      "<script>if (a < b) console.log('<\\/script>');</script>",
    );
    expect(render(style("body::before { content: '</style>'; }"))).toBe(
      "<style>body::before { content: '<\\/style>'; }</style>",
    );
  });

  test("renders void tags without closing tags", () => {
    expect(render(br())).toBe("<br>");
    expect(render(img({ src: "/logo.png", alt: "Logo" }))).toBe('<img src="/logo.png" alt="Logo">');
  });

  test("identifies and renders Html values", () => {
    const document = html([head([title("Hi"), meta({ charset: "utf-8" })]), body(div("Hello"))]);

    expect(isHtml(document)).toBe(true);
    expect(isHtml({ [HTML_SYMBOL]: "<p>trusted</p>" })).toBe(true);
    expect(isHtml("not html")).toBe(false);
    expect(render(document)).toBe(
      '<html><head><title>Hi</title><meta charset="utf-8"></head><body><div>Hello</div></body></html>',
    );
  });

  test("only throws on security-relevant runtime shapes (the rest are silent)", () => {
    // Security: invalid attribute names go directly into raw markup.
    expect(() => (div as unknown as (...args: unknown[]) => unknown)({ "bad<name": "x" })).toThrow(
      "Invalid attribute name: bad<name",
    );
    // Runtime-only: invalid style property name has no type-level analog.
    expect(() =>
      (div as unknown as (...args: unknown[]) => unknown)({
        style: { "color: red": "blue" },
      }),
    ).toThrow("Invalid style property: color: red");

    // Type-bypass cases below are silent — types catch them at compile time.
    expect(render((input as unknown as (a: string) => Html)("child"))).toBe("<input>");
    expect(render((div as unknown as (a: boolean) => Html)(true))).toBe("<div></div>");
    expect(render((div as unknown as (a: object) => Html)({ style: true }))).toBe("<div></div>");
    expect(render((div as unknown as (a: object, b: object) => Html)({} as object, {}))).toBe(
      "<div></div>",
    );
  });

  test("rejects CSS injection in style values", () => {
    expect(() => render(div({ style: { color: "red; background: url(x)" } }))).toThrow(
      "Invalid character in style value",
    );
    expect(() => render(div({ style: { color: "red\n" } }))).toThrow(
      "Invalid character in style value",
    );
    expect(() => render(div({ style: "color: red; background: url(x)" }))).toThrow(
      "Invalid character in style value",
    );
    // Parens / spaces / hyphens are allowed (legitimate CSS values).
    expect(render(div({ style: { background: "url(/x.png)" } }))).toBe(
      '<div style="background: url(/x.png)"></div>',
    );
  });

  test("comment and renderDocument helpers", () => {
    expect(renderDocument(html(body(p("hi"))))).toBe(
      "<!DOCTYPE html><html><body><p>hi</p></body></html>",
    );

    expect(render(comment("hello"))).toBe("<!--hello-->");
    // "--" runs are broken up so the parser can never see them.
    expect(render(comment("a -- b"))).toBe("<!--a -  b-->");
    expect(render(comment("---"))).toBe("<!--- - -->");
    expect(render(comment("----"))).toBe("<!--- - -->");
    expect(render(comment("-----"))).toBe("<!--- - - -->");
    // Sanitized content never contains the substring "--".
    for (const input of ["a--b", "---", "----", "-----", "x---y"]) {
      expect(render(comment(input)).slice(4, -3)).not.toContain("--");
    }
    // Cannot start with > or ->
    expect(render(comment("> bad"))).toBe("<!-- > bad-->");
    expect(render(comment("-> bad"))).toBe("<!-- -> bad-->");
    // Cannot end with -
    expect(render(comment("trailing-"))).toBe("<!--trailing- -->");
  });

  test("preserves text values that need no escaping (fast path)", () => {
    expect(render(p("plain text with no specials"))).toBe("<p>plain text with no specials</p>");
    expect(render(div({ id: "no-special" }))).toBe('<div id="no-special"></div>');
  });

  test("escapes only HTML-special chars", () => {
    expect(render(p("a & b < c > d"))).toBe("<p>a &amp; b &lt; c &gt; d</p>");
  });

  test("renders numeric attribute values without escape", () => {
    expect(render(div({ tabindex: 0 }))).toBe('<div tabindex="0"></div>');
  });

  test("HTML_SYMBOL is the registered rivet.Html symbol", () => {
    expect(HTML_SYMBOL as symbol).toBe(Symbol.for("rivet.Html"));
  });

  test("does not iterate inherited properties on attribute, class, or style objects", () => {
    const attrProto = { onclick: "alert(1)", "data-injected": "yes" };
    const attrs = Object.create(attrProto) as Record<string, unknown>;
    attrs.id = "safe";
    expect(render((div as unknown as (a: object) => Html)(attrs))).toBe('<div id="safe"></div>');

    const classProto = { injected: true };
    const classDict = Object.create(classProto) as Record<string, unknown>;
    classDict.real = true;
    expect(render((div as unknown as (a: object) => Html)({ class: classDict }))).toBe(
      '<div class="real"></div>',
    );

    const styleProto = { color: "red" };
    const styleDict = Object.create(styleProto) as Record<string, unknown>;
    styleDict.opacity = 0;
    expect(render((div as unknown as (a: object) => Html)({ style: styleDict }))).toBe(
      '<div style="opacity: 0"></div>',
    );
  });

  test("supports vendor-prefixed kebab-case style properties", () => {
    expect(
      render(
        div({
          style: { "-webkit-line-clamp": 2, "-ms-grid": "1fr", WebkitTransform: "scale(2)" },
        }),
      ),
    ).toBe('<div style="-webkit-line-clamp: 2; -ms-grid: 1fr; -webkit-transform: scale(2)"></div>');
  });

  test("svg namespace renders elements with self-closing for empty content", () => {
    expect(render(svg.circle())).toBe("<circle/>");
    expect(render(svg.rect({ x: 0, y: 0, width: 10, height: 10 }))).toBe(
      '<rect x="0" y="0" width="10" height="10"/>',
    );
    expect(
      render(
        svg.svg({ viewBox: "0 0 10 10", width: 10, height: 10 }, [
          svg.circle({ cx: 5, cy: 5, r: 4, fill: "tomato" }),
          svg.g({ transform: "translate(1,1)" }, [svg.rect({ width: 2, height: 2 })]),
        ]),
      ),
    ).toBe(
      '<svg viewBox="0 0 10 10" width="10" height="10">' +
        '<circle cx="5" cy="5" r="4" fill="tomato"/>' +
        '<g transform="translate(1,1)"><rect width="2" height="2"/></g>' +
        "</svg>",
    );
    // SVG presentation attrs use wire (kebab) names.
    expect(render(svg.path({ d: "M0 0", "stroke-width": 2, "stroke-linecap": "round" }))).toBe(
      '<path d="M0 0" stroke-width="2" stroke-linecap="round"/>',
    );
  });

  test("svg.text and tspan render paired when they have content", () => {
    expect(
      render(
        svg.text({ x: 5, y: 5, "font-size": 12 }, ["Hello ", svg.tspan({ fill: "red" }, "world")]),
      ),
    ).toBe('<text x="5" y="5" font-size="12">Hello <tspan fill="red">world</tspan></text>');
  });

  test("customElement enforces hyphenated name at the type level and renders correctly", () => {
    const myCard = customElement<{ heading?: string; size?: "sm" | "lg" }>("my-card");
    expect(render(myCard())).toBe("<my-card></my-card>");
    expect(render(myCard({ heading: "Hi", size: "lg", id: "x" }, [p("body")]))).toBe(
      '<my-card heading="Hi" size="lg" id="x"><p>body</p></my-card>',
    );
    // Untyped custom element still works (just gets global attrs).
    const xFoo = customElement("x-foo");
    expect(render(xFoo({ id: "a", "data-thing": 1 }))).toBe(
      '<x-foo id="a" data-thing="1"></x-foo>',
    );
  });

  test("supports modern HTML attributes", () => {
    // hidden="until-found" alongside the boolean form
    expect(render(div({ hidden: "until-found" }))).toBe('<div hidden="until-found"></div>');
    expect(render(div({ hidden: true }))).toBe("<div hidden></div>");

    // writingsuggestions is enumerated, not boolean
    expect(render(div({ writingsuggestions: false }))).toBe(
      '<div writingsuggestions="false"></div>',
    );

    // Invoker Commands API on <button>
    expect(render(button({ command: "show-modal", commandfor: "dlg" }, "Open"))).toBe(
      '<button command="show-modal" commandfor="dlg">Open</button>',
    );

    // <dialog closedby>
    expect(render(dialog({ open: true, closedby: "any" }, "Hi"))).toBe(
      '<dialog open closedby="any">Hi</dialog>',
    );

    // Declarative Shadow DOM on <template> (shadowroot* booleans render bare)
    expect(render(template({ shadowrootmode: "open", shadowrootclonable: true }))).toBe(
      "<template shadowrootmode=\"open\" shadowrootclonable></template>",
    );

    // <link blocking> for parity with <script>/<style>
    expect(render(link({ rel: "stylesheet", href: "/x.css", blocking: "render" }))).toBe(
      '<link rel="stylesheet" href="/x.css" blocking="render">',
    );

    // <video disable*> are boolean attributes
    expect(
      render(
        video({ src: "/x.mp4", disablepictureinpicture: true, disableremoteplayback: true }),
      ),
    ).toBe('<video src="/x.mp4" disablepictureinpicture disableremoteplayback></video>');
  });
});
