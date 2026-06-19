// rivet/tests/type-tests — compile-only type assertions.
//
// This file has no runtime test cases and is never executed by `bun test`.
// It exists solely to be checked by `tsc --noEmit`: the `@ts-expect-error`
// directives below fail the typecheck if any of the asserted misuses ever
// stop being errors.

import {
  a,
  button,
  customElement,
  div,
  fragment,
  img,
  input,
  link,
  p,
  script,
  svg,
} from "../src/index";

// Basic shapes
div();
div("child");
div(["child", p("nested"), null, undefined, false]);
div(["child", [p("nested"), ["deep"]]]);
div({
  id: "section",
  class: ["base", { active: true, hidden: false }, [["deep"]]],
  style: {
    fontWeight: "bold",
    "--accent-color": "tomato",
    opacity: 0,
  },
  "data-id": "123",
  "aria-label": "Section",
});
div({ class: { active: true, disabled: false } }, p("x"));
div(p("hello"));
fragment([p("one"), [p("two")]]);

// Element-specific attributes
a({ href: "/foo", target: "_blank" });
a({ download: true });
a({ download: "report.pdf" });
button({ type: "submit", disabled: true });
input();
input({ type: "text", disabled: true });
img({ src: "/x.png", loading: "lazy", decoding: "async", fetchpriority: "high" });
link({ rel: "preload", as: "font", crossorigin: "anonymous" });
script({ async: true, src: "/x.js", referrerpolicy: "no-referrer" });

// SVG namespace
svg.svg({ viewBox: "0 0 10 10", width: 10, height: 10 }, [
  svg.circle({ cx: 5, cy: 5, r: 4, fill: "tomato", "stroke-width": 2 }),
  svg.path({ d: "M0 0 L10 10", stroke: "black" }),
  svg.text({ x: 5, y: 5, "font-size": 12 }, "hi"),
]);

// Custom elements
const appCard = customElement<{ heading?: string; size?: "sm" | "lg" }>("app-card");
appCard();
appCard("text");
appCard({ heading: "Hi", size: "lg", id: "x", class: "card" }, [p("body")]);

// @ts-expect-error invalid attribute for div
div({ href: "/x" });

// @ts-expect-error invalid attribute for a
a({ src: "/x" });

// @ts-expect-error void tags reject children
input({ type: "text" }, "Children");

// @ts-expect-error true is not a valid child
div(true);

// @ts-expect-error plain objects are not children
div({ active: true });

// @ts-expect-error style booleans are not supported
div({ style: true });

// @ts-expect-error invalid loading value
img({ loading: "yes" });

// @ts-expect-error invalid button type
button({ type: "send" });

// @ts-expect-error invalid dir
div({ dir: "lalala" });

// @ts-expect-error invalid fetchpriority
img({ fetchpriority: "urgent" });

// @ts-expect-error invalid svg attribute on circle
svg.circle({ "stroke-style": "dashed" });

// @ts-expect-error custom element name must contain a hyphen
customElement("nohyphen");

// @ts-expect-error custom element attribute outside the declared shape
appCard({ unknown: 1 });
