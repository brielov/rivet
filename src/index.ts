// rivet — typed HTML builder.
//
// Public entry point. Re-exports the public surface from the internal modules
// and defines the HTML element builders. SVG is exposed as a namespace.
//
// Module map:
//   ./types       foundational types (Html, Builder, ChildInput, ...)
//   ./attributes  HTML attribute interfaces and ElementAttributes table
//   ./runtime     internal rendering machinery (escape, render, makeTag)
//   ./svg         SVG attribute interfaces and element builders
//   ./index       (this file) public API + HTML element exports

import type {
  ElementAttributes,
  ElementBuilder,
  GlobalAttributes,
  NonVoidElementName,
  VoidElementBuilder,
  VoidElementName,
} from "./attributes";
import { makeTag, makeVoidTag, NORMAL_PARENT, renderChild } from "./runtime";
import { type Builder, type ChildInput, HTML_SYMBOL, type Html } from "./types";

// ============================================================================
// Public re-exports
// ============================================================================

export type {
  AttributeValue,
  Builder,
  ChildInput,
  ClassValue,
  Html,
  StyleValue,
} from "./types";
export type { AttributesFor, ElementAttributes, GlobalAttributes } from "./attributes";
export { isHtml } from "./runtime";

// ============================================================================
// Public helpers
// ============================================================================

/** Render an `Html` value to its final string form. */
export function render(html: Html): string {
  return html[HTML_SYMBOL];
}

/** Render with a leading `<!DOCTYPE html>`. */
export function renderDocument(html: Html): string {
  return "<!DOCTYPE html>" + html[HTML_SYMBOL];
}

/** Wrap a trusted markup string as `Html`. The content is **not** escaped. */
export function unsafeRaw(markup: string): Html {
  return { [HTML_SYMBOL]: markup };
}

/**
 * Build a sanitized HTML comment. `--` runs are broken up and any leading
 * `>`/`->` or trailing `-`/`<!` is neutralized so the output is always a
 * valid HTML comment node.
 */
export function comment(text: string): Html {
  let safe = text.replace(/--/g, "- ");
  if (safe.endsWith("-")) safe += " ";
  if (safe.startsWith(">") || safe.startsWith("->")) safe = " " + safe;
  if (safe.endsWith("<!")) safe += " ";
  return { [HTML_SYMBOL]: "<!--" + safe + "-->" };
}

/** Group children with no wrapping element. */
export function fragment(): Html;
export function fragment(child: ChildInput): Html;
export function fragment(child?: ChildInput): Html {
  if (child === undefined) return { [HTML_SYMBOL]: "" };
  return { [HTML_SYMBOL]: renderChild(NORMAL_PARENT, child) };
}

/**
 * Build a typed builder for a custom element (web component).
 *
 * The hyphen requirement on the name is enforced **at the type level** —
 * there is no runtime check.
 *
 * @example
 *   const appCard = customElement<{ heading?: string; size?: "sm" | "lg" }>("app-card");
 *   appCard({ heading: "Hi", size: "lg" }, [p("body")]);
 */
export function customElement<Attrs extends object = {}>(
  name: `${string}-${string}`,
): Builder<GlobalAttributes & Attrs> {
  return makeTag<GlobalAttributes & Attrs>(name);
}

// ============================================================================
// HTML element exports
// ============================================================================

// HTML-specific wrappers that pull the typed attributes out of the
// ElementAttributes table.
function tag<K extends NonVoidElementName>(name: K): ElementBuilder<K> {
  return makeTag<GlobalAttributes & ElementAttributes[K]>(name);
}
function voidTag<K extends VoidElementName>(name: K): VoidElementBuilder<K> {
  return makeVoidTag<GlobalAttributes & ElementAttributes[K]>(name);
}

export const a = tag("a");
export const abbr = tag("abbr");
export const address = tag("address");
export const area = voidTag("area");
export const article = tag("article");
export const aside = tag("aside");
export const audio = tag("audio");
export const b = tag("b");
export const base = voidTag("base");
export const blockquote = tag("blockquote");
export const body = tag("body");
export const br = voidTag("br");
export const button = tag("button");
export const canvas = tag("canvas");
export const caption = tag("caption");
export const cite = tag("cite");
export const code = tag("code");
export const col = voidTag("col");
export const colgroup = tag("colgroup");
export const data = tag("data");
export const datalist = tag("datalist");
export const dd = tag("dd");
export const del = tag("del");
export const details = tag("details");
export const dialog = tag("dialog");
export const div = tag("div");
export const dl = tag("dl");
export const dt = tag("dt");
export const em = tag("em");
export const embed = voidTag("embed");
export const fieldset = tag("fieldset");
export const figcaption = tag("figcaption");
export const figure = tag("figure");
export const footer = tag("footer");
export const form = tag("form");
export const h1 = tag("h1");
export const h2 = tag("h2");
export const h3 = tag("h3");
export const h4 = tag("h4");
export const h5 = tag("h5");
export const h6 = tag("h6");
export const head = tag("head");
export const header = tag("header");
export const hr = voidTag("hr");
export const html = tag("html");
export const i = tag("i");
export const iframe = tag("iframe");
export const img = voidTag("img");
export const input = voidTag("input");
export const ins = tag("ins");
export const label = tag("label");
export const legend = tag("legend");
export const li = tag("li");
export const link = voidTag("link");
export const main = tag("main");
export const map = tag("map");
export const mark = tag("mark");
export const menu = tag("menu");
export const meta = voidTag("meta");
export const meter = tag("meter");
export const nav = tag("nav");
export const noscript = tag("noscript");
export const object = tag("object");
export const ol = tag("ol");
export const optgroup = tag("optgroup");
export const option = tag("option");
export const output = tag("output");
export const p = tag("p");
export const picture = tag("picture");
export const pre = tag("pre");
export const progress = tag("progress");
export const q = tag("q");
export const s = tag("s");
export const script = tag("script");
export const search = tag("search");
export const section = tag("section");
export const select = tag("select");
export const slot = tag("slot");
export const small = tag("small");
export const source = voidTag("source");
export const span = tag("span");
export const strong = tag("strong");
export const style = tag("style");
export const sub = tag("sub");
export const summary = tag("summary");
export const sup = tag("sup");
export const table = tag("table");
export const tbody = tag("tbody");
export const td = tag("td");
export const template = tag("template");
export const textarea = tag("textarea");
export const tfoot = tag("tfoot");
export const th = tag("th");
export const thead = tag("thead");
export const time = tag("time");
export const title = tag("title");
export const tr = tag("tr");
export const track = voidTag("track");
export const u = tag("u");
export const ul = tag("ul");
export const video = tag("video");
export const wbr = voidTag("wbr");

// ============================================================================
// SVG namespace re-export
// ============================================================================

export * as svg from "./svg";
