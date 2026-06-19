// rivet/src/runtime — internal rendering machinery.
//
// Nothing in this module is part of the documented public API.
// Consumers should import from the top-level entry (`./index`) instead.
//
// Invariants:
//   - render() output is always safe HTML, given typed inputs.
//   - Strings in text/attribute contexts are escaped.
//   - Strings in <script>/<style> are encoded so the HTML parser cannot
//     leave the raw-text state (closing-tag breakouts neutralized).
//   - Style values are validated against CSS-context injection.

import {
  type Builder,
  type ClassValue,
  HTML_SYMBOL,
  type Html,
  type StyleValue,
  type VoidBuilder,
} from "./types";

/** Arbitrary attribute record that the runtime iterates over. */
type AttributeRecord = Readonly<Record<string, unknown>>;

// ============================================================================
// Constants
// ============================================================================

// HTML attributes whose presence (not value) is the boolean.
//   true  -> render the bare attribute
//   false -> omit
//   string/number -> render as a value
const BOOLEAN_ATTRIBUTES: ReadonlySet<string> = new Set([
  "allowfullscreen",
  "async",
  "autofocus",
  "autoplay",
  "checked",
  "controls",
  "default",
  "defer",
  "disabled",
  "disablepictureinpicture",
  "disableremoteplayback",
  "download",
  "formnovalidate",
  "hidden",
  "inert",
  "ismap",
  "itemscope",
  "loop",
  "multiple",
  "muted",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "readonly",
  "required",
  "reversed",
  "selected",
  "shadowrootclonable",
  "shadowrootdelegatesfocus",
  "shadowrootserializable",
]);

// Cache for camelCase -> kebab-case CSS property conversions.
const CSS_PROPERTY_CACHE: Record<string, string> = Object.create(null);

/** Sentinel parentName signalling "not a raw-text element" (used by fragment). */
export const NORMAL_PARENT = "" as const;

// ============================================================================
// Html helpers
// ============================================================================

export function isHtml(input: unknown): input is Html {
  return (
    typeof input === "object" &&
    input !== null &&
    HTML_SYMBOL in input &&
    typeof (input as Record<typeof HTML_SYMBOL, unknown>)[HTML_SYMBOL] === "string"
  );
}

function makeHtml(value: string): Html {
  return { [HTML_SYMBOL]: value };
}

// ============================================================================
// Escape — fast path scans for special chars; allocates only on hit.
// ============================================================================

export function escapeText(value: string): string {
  const len = value.length;
  let i = 0;
  for (; i < len; i++) {
    const c = value.charCodeAt(i);
    if (c === 38 /* & */ || c === 60 /* < */ || c === 62 /* > */) break;
  }
  if (i === len) return value;

  let out = value.slice(0, i);
  let last = i;
  for (; i < len; i++) {
    const c = value.charCodeAt(i);
    let escape: string;
    if (c === 38) escape = "&amp;";
    else if (c === 60) escape = "&lt;";
    else if (c === 62) escape = "&gt;";
    else continue;
    if (last !== i) out += value.slice(last, i);
    out += escape;
    last = i + 1;
  }
  if (last !== len) out += value.slice(last);
  return out;
}

export function escapeAttribute(value: string): string {
  const len = value.length;
  let i = 0;
  for (; i < len; i++) {
    const c = value.charCodeAt(i);
    if (
      c === 38 /* & */ ||
      c === 60 /* < */ ||
      c === 62 /* > */ ||
      c === 34 /* " */ ||
      c === 39 /* ' */
    )
      break;
  }
  if (i === len) return value;

  let out = value.slice(0, i);
  let last = i;
  for (; i < len; i++) {
    const c = value.charCodeAt(i);
    let escape: string;
    if (c === 38) escape = "&amp;";
    else if (c === 60) escape = "&lt;";
    else if (c === 62) escape = "&gt;";
    else if (c === 34) escape = "&quot;";
    else if (c === 39) escape = "&#39;";
    else continue;
    if (last !== i) out += value.slice(last, i);
    out += escape;
    last = i + 1;
  }
  if (last !== len) out += value.slice(last);
  return out;
}

const SCRIPT_CLOSE = /<\/script/giu;
const STYLE_CLOSE = /<\/style/giu;

/**
 * Encode a closing tag breakout inside <script>/<style> raw-text content so
 * the HTML parser cannot leave the raw-text state. The substring `</tag` is
 * rewritten to `<\/tag` which is invisible to the HTML tokenizer but valid
 * in JS strings (`\/` -> `/`) and CSS strings.
 */
function escapeRawText(value: string, kind: "script" | "style"): string {
  const re = kind === "script" ? SCRIPT_CLOSE : STYLE_CLOSE;
  re.lastIndex = 0;
  if (!re.test(value)) return value;
  re.lastIndex = 0;
  return value.replace(re, (m) => "<\\/" + m.slice(2));
}

// ============================================================================
// Validation
// ============================================================================

function isValidAttributeName(name: string): boolean {
  const len = name.length;
  if (len === 0) return false;
  for (let i = 0; i < len; i++) {
    const c = name.charCodeAt(i);
    // Forbid: U+0000..U+001F, U+007F, space, ", ', /, <, =, >
    if (c < 32 || c === 127) return false;
    if (
      c === 32 /*   */ ||
      c === 34 /* " */ ||
      c === 39 /* ' */ ||
      c === 47 /* / */ ||
      c === 60 /* < */ ||
      c === 61 /* = */ ||
      c === 62 /* > */
    )
      return false;
  }
  return true;
}

function isAttributeRecord(input: unknown): input is AttributeRecord {
  return (
    typeof input === "object" && input !== null && !Array.isArray(input) && !(HTML_SYMBOL in input)
  );
}

// ============================================================================
// Class
// ============================================================================

interface ClassDictLike {
  [k: string]: unknown;
}

function appendClass(value: ClassValue, acc: string): string {
  if (!value) return acc;

  if (typeof value === "string") {
    return acc ? acc + " " + value : value;
  }
  if (typeof value === "number") {
    const s = String(value);
    return acc ? acc + " " + s : s;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) acc = appendClass(value[i] as ClassValue, acc);
    return acc;
  }
  if (typeof value === "object") {
    const dict = value as ClassDictLike;
    for (const k in dict) {
      if (!Object.hasOwn(dict, k)) continue;
      if (dict[k]) acc = acc ? acc + " " + k : k;
    }
  }
  return acc;
}

function toClassName(value: ClassValue): string {
  return appendClass(value, "");
}

// ============================================================================
// Style
// ============================================================================

function toCssProperty(input: string): string {
  const cached = CSS_PROPERTY_CACHE[input];
  if (cached !== undefined) return cached;

  let out: string;
  if (input.startsWith("--")) {
    if (!/^--[A-Za-z_][A-Za-z0-9_-]*$/u.test(input)) {
      throw new TypeError(`Invalid style property: ${input}`);
    }
    out = input;
  } else {
    // Allow an optional leading hyphen for vendor-prefixed kebab-case.
    if (!/^-?[A-Za-z_][A-Za-z0-9_-]*$/u.test(input)) {
      throw new TypeError(`Invalid style property: ${input}`);
    }
    let kebab = "";
    let hasUpper = false;
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      if (c >= 65 && c <= 90 /* A-Z */) {
        kebab += "-" + String.fromCharCode(c + 32);
        hasUpper = true;
      } else {
        kebab += input[i];
      }
    }
    // -ms- vendor prefix doesn't get a leading dash from camelCase conversion.
    if (hasUpper && kebab.startsWith("ms-")) kebab = "-" + kebab;
    out = kebab;
  }

  CSS_PROPERTY_CACHE[input] = out;
  return out;
}

/**
 * Validate a style value (the right-hand side of a CSS declaration).
 *
 * We forbid characters that would let user data inject additional CSS
 * declarations or break out of the inline-style context.
 */
function checkStyleValue(value: string): void {
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    if (
      c === 0 ||
      c === 10 /* \n */ ||
      c === 12 /* \f */ ||
      c === 13 /* \r */ ||
      c === 59 /* ; */ ||
      c === 123 /* { */ ||
      c === 125 /* } */
    ) {
      throw new TypeError(`Invalid character in style value: ${JSON.stringify(value)}`);
    }
  }
}

function toStyleAttribute(value: StyleValue): string {
  if (value === null || value === undefined) return "";

  if (typeof value === "string") {
    checkStyleValue(value);
    return value;
  }

  // Type-bypass guard: a non-object slipped through. Behaviour is undefined;
  // fall through to a safe empty string rather than duplicating types.
  if (typeof value !== "object" || Array.isArray(value)) return "";

  let out = "";
  for (const property in value) {
    if (!Object.hasOwn(value, property)) continue;
    const propertyValue = value[property];
    if (propertyValue === null || propertyValue === undefined) continue;

    let valueStr: string;
    if (typeof propertyValue === "number") {
      valueStr = String(propertyValue);
    } else if (typeof propertyValue === "string") {
      checkStyleValue(propertyValue);
      valueStr = propertyValue;
    } else {
      continue;
    }

    const cssName = toCssProperty(property);
    out = out ? out + "; " + cssName + ": " + valueStr : cssName + ": " + valueStr;
  }
  return out;
}

// ============================================================================
// Attribute serialization
// ============================================================================

function renderAttributes(attrs: AttributeRecord): string {
  let out = "";
  for (const name in attrs) {
    if (!Object.hasOwn(attrs, name)) continue;
    const value = attrs[name];

    // class
    if (name === "class") {
      const className = toClassName(value as ClassValue);
      if (className) out += ` class="${escapeAttribute(className)}"`;
      continue;
    }

    // style
    if (name === "style") {
      const style = toStyleAttribute(value as StyleValue);
      if (style) out += ` style="${escapeAttribute(style)}"`;
      continue;
    }

    if (value === null || value === undefined) continue;

    // Security: attribute names go into raw markup. Even though the type
    // system constrains keys, spread of user-controlled data can produce
    // arbitrary names. A `<` or `>` here is an XSS vector.
    if (!isValidAttributeName(name)) {
      throw new TypeError(`Invalid attribute name: ${name}`);
    }

    if (typeof value === "boolean") {
      if (BOOLEAN_ATTRIBUTES.has(name)) {
        if (value) out += " " + name;
      } else {
        out += ` ${name}="${value ? "true" : "false"}"`;
      }
      continue;
    }

    if (typeof value === "number") {
      // Numbers don't contain HTML-special characters; skip escape pass.
      out += ` ${name}="${value}"`;
      continue;
    }

    if (typeof value === "string") {
      out += ` ${name}="${escapeAttribute(value)}"`;
      continue;
    }

    // Type-bypass: silently skip unsupported value shapes.
  }
  return out;
}

// ============================================================================
// Children
// ============================================================================

export function renderChild(parentName: string, child: unknown): string {
  if (child === null || child === undefined || child === false) return "";

  if (typeof child === "string") {
    if (parentName === "script") return escapeRawText(child, "script");
    if (parentName === "style") return escapeRawText(child, "style");
    return escapeText(child);
  }

  if (typeof child === "number") {
    // Numbers can't contain HTML-special chars.
    return String(child);
  }

  if (Array.isArray(child)) {
    let out = "";
    for (let i = 0; i < child.length; i++) {
      out += renderChild(parentName, child[i]);
    }
    return out;
  }

  if (isHtml(child)) {
    return child[HTML_SYMBOL];
  }

  // Type-bypass: silently skip anything else.
  return "";
}

// ============================================================================
// Tag builders
// ============================================================================

/**
 * Build a non-void element. Each builder closes over its own `<name`/`</name>`
 * prefix strings; no per-call template-literal evaluation.
 *
 * If `selfClose` is set, the element renders as `<name ... />` when it has
 * no children (canonical SVG serialization).
 */
export function makeTag<Attrs extends object>(name: string, selfClose = false): Builder<Attrs> {
  const open = `<${name}`;
  const close = `</${name}>`;

  function build(a?: unknown, b?: unknown): Html {
    if (a === undefined && b === undefined) {
      return makeHtml(selfClose ? open + "/>" : open + ">" + close);
    }

    let attrs: AttributeRecord | undefined;
    let child: unknown;

    if (b === undefined) {
      if (isAttributeRecord(a)) {
        attrs = a;
      } else {
        child = a;
      }
    } else {
      // Two arguments: the first must be an attributes record.
      if (!isAttributeRecord(a)) {
        throw new TypeError(`Expected attributes as the first argument to <${name}>.`);
      }
      attrs = a;
      child = b;
    }

    const head = attrs === undefined ? open : open + renderAttributes(attrs);
    const body = child === undefined ? "" : renderChild(name, child);
    if (selfClose && body === "") {
      return makeHtml(head + "/>");
    }
    return makeHtml(head + ">" + body + close);
  }

  return build as unknown as Builder<Attrs>;
}

/** Build a void HTML element (no children allowed at the type level). */
export function makeVoidTag<Attrs extends object>(name: string): VoidBuilder<Attrs> {
  const open = `<${name}`;

  function build(a?: unknown): Html {
    if (a === undefined) return makeHtml(open + ">");
    if (!isAttributeRecord(a)) {
      // Type-bypass: silently emit just the void tag.
      return makeHtml(open + ">");
    }
    return makeHtml(open + renderAttributes(a) + ">");
  }

  return build as unknown as VoidBuilder<Attrs>;
}
