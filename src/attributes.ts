// rivet/src/attributes — HTML attribute shapes.
//
// Per-element attribute interfaces, the ElementAttributes lookup table,
// and the typed Builder aliases used by HTML element exports.

import type {
  AttributeInput,
  AttributeValue,
  Builder,
  ClassValue,
  Loose,
  StyleValue,
  VoidBuilder,
} from "./types";

// ============================================================================
// Enumerated unions
// ============================================================================

type Target = Loose<"_self" | "_blank" | "_parent" | "_top">;
type Loading = "lazy" | "eager";
type Crossorigin = "" | "anonymous" | "use-credentials";
type Decoding = "sync" | "async" | "auto";
type FetchPriority = "high" | "low" | "auto";
type ReferrerPolicy =
  | ""
  | "no-referrer"
  | "no-referrer-when-downgrade"
  | "origin"
  | "origin-when-cross-origin"
  | "same-origin"
  | "strict-origin"
  | "strict-origin-when-cross-origin"
  | "unsafe-url";
type Dir = "ltr" | "rtl" | "auto";
type InputMode = "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
type EnterKeyHint = "enter" | "done" | "go" | "next" | "previous" | "search" | "send";
type AutoCapitalize = "off" | "none" | "on" | "sentences" | "words" | "characters";
type FormMethod = "get" | "post" | "dialog";
type FormEnctype = "application/x-www-form-urlencoded" | "multipart/form-data" | "text/plain";
type LinkAs =
  | "audio"
  | "document"
  | "embed"
  | "fetch"
  | "font"
  | "image"
  | "object"
  | "script"
  | "style"
  | "track"
  | "video"
  | "worker";
type ButtonType = "submit" | "reset" | "button";
type InputType = Loose<
  | "button"
  | "checkbox"
  | "color"
  | "date"
  | "datetime-local"
  | "email"
  | "file"
  | "hidden"
  | "image"
  | "month"
  | "number"
  | "password"
  | "radio"
  | "range"
  | "reset"
  | "search"
  | "submit"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week"
>;

// Shorthand value-type aliases used heavily below.
type B = boolean | null | undefined;
type S = string | null | undefined;
type SN = string | number | null | undefined;

// ============================================================================
// Globals
// ============================================================================

export interface GlobalAttributes {
  id?: SN;
  class?: ClassValue;
  title?: S;
  hidden?: B | "until-found";
  role?: S;
  style?: StyleValue;
  accesskey?: S;
  autocapitalize?: AutoCapitalize;
  autofocus?: B;
  contenteditable?: B | "true" | "false" | "plaintext-only" | "inherit";
  dir?: Dir;
  draggable?: B | "true" | "false";
  enterkeyhint?: EnterKeyHint;
  inert?: B;
  inputmode?: InputMode;
  is?: S;
  itemid?: S;
  itemprop?: S;
  itemref?: S;
  itemscope?: B;
  itemtype?: S;
  lang?: S;
  nonce?: S;
  part?: S;
  popover?: "" | "auto" | "manual";
  slot?: S;
  spellcheck?: B | "true" | "false";
  tabindex?: SN;
  translate?: "yes" | "no";
  writingsuggestions?: B | "true" | "false";
  readonly [attribute: `aria-${string}`]: AttributeValue;
  readonly [attribute: `data-${string}`]: AttributeValue;
}

// ============================================================================
// Per-element attribute interfaces
// ============================================================================

interface NoAttributes {}

interface AnchorAttributes {
  download?: B | string;
  href?: S;
  hreflang?: S;
  ping?: S;
  referrerpolicy?: ReferrerPolicy;
  rel?: S;
  target?: Target;
  type?: S;
}

interface AreaAttributes extends AnchorAttributes {
  alt?: S;
  coords?: S;
  shape?: "rect" | "circle" | "poly" | "default";
}

interface AudioVideoAttributes {
  autoplay?: B;
  controls?: B;
  crossorigin?: Crossorigin;
  disableremoteplayback?: B;
  loop?: B;
  muted?: B;
  playsinline?: B;
  preload?: "" | "none" | "metadata" | "auto";
  src?: S;
}

interface MediaAttributes extends AudioVideoAttributes {
  disablepictureinpicture?: B;
  height?: SN;
  poster?: S;
  width?: SN;
}

interface BaseAttributes {
  href?: S;
  target?: Target;
}

interface BlockquoteAttributes {
  cite?: S;
}

interface ButtonAttributes {
  autofocus?: B;
  command?: S;
  commandfor?: S;
  disabled?: B;
  form?: S;
  formaction?: S;
  formenctype?: FormEnctype;
  formmethod?: FormMethod;
  formnovalidate?: B;
  formtarget?: Target;
  name?: S;
  popovertarget?: S;
  popovertargetaction?: "toggle" | "show" | "hide";
  type?: ButtonType;
  value?: SN;
}

interface CanvasAttributes {
  height?: SN;
  width?: SN;
}

interface ColAttributes {
  span?: SN;
}

interface DataAttrAttributes {
  value?: SN;
}

interface DelInsAttributes {
  cite?: S;
  datetime?: S;
}

interface DetailsAttributes {
  open?: B;
  name?: S;
}

interface DialogAttributes {
  closedby?: "any" | "closerequest" | "none";
  open?: B;
}

interface EmbedAttributes {
  height?: SN;
  src?: S;
  type?: S;
  width?: SN;
}

interface FieldsetAttributes {
  disabled?: B;
  form?: S;
  name?: S;
}

interface FormAttributes {
  "accept-charset"?: S;
  action?: S;
  autocomplete?: "on" | "off";
  enctype?: FormEnctype;
  method?: FormMethod;
  name?: S;
  novalidate?: B;
  rel?: S;
  target?: Target;
}

interface HtmlElementAttributes {
  xmlns?: S;
}

interface IframeAttributes {
  allow?: S;
  allowfullscreen?: B;
  height?: SN;
  loading?: Loading;
  name?: S;
  referrerpolicy?: ReferrerPolicy;
  sandbox?: S;
  src?: S;
  srcdoc?: S;
  width?: SN;
}

interface ImgAttributes {
  alt?: S;
  crossorigin?: Crossorigin;
  decoding?: Decoding;
  fetchpriority?: FetchPriority;
  height?: SN;
  ismap?: B;
  loading?: Loading;
  referrerpolicy?: ReferrerPolicy;
  sizes?: S;
  src?: S;
  srcset?: S;
  usemap?: S;
  width?: SN;
}

interface InputAttributes {
  accept?: S;
  alt?: S;
  autocomplete?: S;
  capture?: "user" | "environment" | B;
  checked?: B;
  dirname?: S;
  disabled?: B;
  form?: S;
  formaction?: S;
  formenctype?: FormEnctype;
  formmethod?: FormMethod;
  formnovalidate?: B;
  formtarget?: Target;
  height?: SN;
  list?: S;
  max?: SN;
  maxlength?: SN;
  min?: SN;
  minlength?: SN;
  multiple?: B;
  name?: S;
  pattern?: S;
  placeholder?: S;
  popovertarget?: S;
  popovertargetaction?: "toggle" | "show" | "hide";
  readonly?: B;
  required?: B;
  size?: SN;
  src?: S;
  step?: SN;
  type?: InputType;
  value?: SN;
  width?: SN;
}

interface LabelAttributes {
  for?: S;
}

interface LiAttributes {
  value?: SN;
}

interface LinkAttributes {
  as?: LinkAs;
  blocking?: S;
  crossorigin?: Crossorigin;
  fetchpriority?: FetchPriority;
  href?: S;
  hreflang?: S;
  imagesizes?: S;
  imagesrcset?: S;
  integrity?: S;
  media?: S;
  referrerpolicy?: ReferrerPolicy;
  rel?: S;
  sizes?: S;
  type?: S;
}

interface MapAttributes {
  name?: S;
}

interface MetaAttributes {
  charset?: S;
  content?: S;
  "http-equiv"?: S;
  media?: S;
  name?: S;
}

interface MeterAttributes {
  high?: SN;
  low?: SN;
  max?: SN;
  min?: SN;
  optimum?: SN;
  value?: SN;
}

interface ObjectAttributes {
  data?: S;
  form?: S;
  height?: SN;
  name?: S;
  type?: S;
  width?: SN;
}

interface OlAttributes {
  reversed?: B;
  start?: SN;
  type?: "1" | "a" | "A" | "i" | "I";
}

interface OptgroupAttributes {
  disabled?: B;
  label?: S;
}

interface OptionAttributes {
  disabled?: B;
  label?: S;
  selected?: B;
  value?: SN;
}

interface OutputAttributes {
  for?: S;
  form?: S;
  name?: S;
}

interface ProgressAttributes {
  max?: SN;
  value?: SN;
}

interface QuoteAttributes {
  cite?: S;
}

interface ScriptAttributes {
  async?: B;
  blocking?: S;
  crossorigin?: Crossorigin;
  defer?: B;
  fetchpriority?: FetchPriority;
  integrity?: S;
  nomodule?: B;
  nonce?: S;
  referrerpolicy?: ReferrerPolicy;
  src?: S;
  type?: S;
}

interface SelectAttributes {
  autocomplete?: S;
  disabled?: B;
  form?: S;
  multiple?: B;
  name?: S;
  required?: B;
  size?: SN;
}

interface SlotAttributes {
  name?: S;
}

interface SourceAttributes {
  height?: SN;
  media?: S;
  sizes?: S;
  src?: S;
  srcset?: S;
  type?: S;
  width?: SN;
}

interface StyleElementAttributes {
  blocking?: S;
  media?: S;
  nonce?: S;
  title?: S;
}

interface TableCellAttributes {
  colspan?: SN;
  headers?: S;
  rowspan?: SN;
}

interface TdAttributes extends TableCellAttributes {}
interface ThAttributes extends TableCellAttributes {
  abbr?: S;
  scope?: "row" | "col" | "rowgroup" | "colgroup";
}

interface TemplateAttributes {
  shadowrootmode?: "open" | "closed";
  shadowrootdelegatesfocus?: B;
  shadowrootclonable?: B;
  shadowrootserializable?: B;
}

interface TextareaAttributes {
  autocomplete?: S;
  cols?: SN;
  dirname?: S;
  disabled?: B;
  form?: S;
  maxlength?: SN;
  minlength?: SN;
  name?: S;
  placeholder?: S;
  readonly?: B;
  required?: B;
  rows?: SN;
  wrap?: "hard" | "soft";
}

interface TimeAttributes {
  datetime?: S;
}

interface TrackAttributes {
  default?: B;
  kind?: "subtitles" | "captions" | "descriptions" | "chapters" | "metadata";
  label?: S;
  src?: S;
  srclang?: S;
}

// ============================================================================
// Element attributes table
// ============================================================================

export interface ElementAttributes {
  a: AnchorAttributes;
  abbr: NoAttributes;
  address: NoAttributes;
  area: AreaAttributes;
  article: NoAttributes;
  aside: NoAttributes;
  audio: AudioVideoAttributes;
  b: NoAttributes;
  base: BaseAttributes;
  blockquote: BlockquoteAttributes;
  body: NoAttributes;
  br: NoAttributes;
  button: ButtonAttributes;
  canvas: CanvasAttributes;
  caption: NoAttributes;
  cite: NoAttributes;
  code: NoAttributes;
  col: ColAttributes;
  colgroup: ColAttributes;
  data: DataAttrAttributes;
  datalist: NoAttributes;
  dd: NoAttributes;
  del: DelInsAttributes;
  details: DetailsAttributes;
  dialog: DialogAttributes;
  div: NoAttributes;
  dl: NoAttributes;
  dt: NoAttributes;
  em: NoAttributes;
  embed: EmbedAttributes;
  fieldset: FieldsetAttributes;
  figcaption: NoAttributes;
  figure: NoAttributes;
  footer: NoAttributes;
  form: FormAttributes;
  h1: NoAttributes;
  h2: NoAttributes;
  h3: NoAttributes;
  h4: NoAttributes;
  h5: NoAttributes;
  h6: NoAttributes;
  head: NoAttributes;
  header: NoAttributes;
  hr: NoAttributes;
  html: HtmlElementAttributes;
  i: NoAttributes;
  iframe: IframeAttributes;
  img: ImgAttributes;
  input: InputAttributes;
  ins: DelInsAttributes;
  label: LabelAttributes;
  legend: NoAttributes;
  li: LiAttributes;
  link: LinkAttributes;
  main: NoAttributes;
  map: MapAttributes;
  mark: NoAttributes;
  menu: NoAttributes;
  meta: MetaAttributes;
  meter: MeterAttributes;
  nav: NoAttributes;
  noscript: NoAttributes;
  object: ObjectAttributes;
  ol: OlAttributes;
  optgroup: OptgroupAttributes;
  option: OptionAttributes;
  output: OutputAttributes;
  p: NoAttributes;
  picture: NoAttributes;
  pre: NoAttributes;
  progress: ProgressAttributes;
  q: QuoteAttributes;
  s: NoAttributes;
  script: ScriptAttributes;
  search: NoAttributes;
  section: NoAttributes;
  select: SelectAttributes;
  slot: SlotAttributes;
  small: NoAttributes;
  source: SourceAttributes;
  span: NoAttributes;
  strong: NoAttributes;
  style: StyleElementAttributes;
  sub: NoAttributes;
  summary: NoAttributes;
  sup: NoAttributes;
  table: NoAttributes;
  tbody: NoAttributes;
  td: TdAttributes;
  template: TemplateAttributes;
  textarea: TextareaAttributes;
  tfoot: NoAttributes;
  th: ThAttributes;
  thead: NoAttributes;
  time: TimeAttributes;
  title: NoAttributes;
  tr: NoAttributes;
  track: TrackAttributes;
  u: NoAttributes;
  ul: NoAttributes;
  video: MediaAttributes;
  wbr: NoAttributes;
}

export type ElementName = keyof ElementAttributes;

export type VoidElementName =
  | "area"
  | "base"
  | "br"
  | "col"
  | "embed"
  | "hr"
  | "img"
  | "input"
  | "link"
  | "meta"
  | "source"
  | "track"
  | "wbr";

export type NonVoidElementName = Exclude<ElementName, VoidElementName>;

/**
 * The full attribute object accepted by an HTML element of a given name —
 * its element-specific attributes plus the global ones.
 */
export type AttributesFor<K extends ElementName> = AttributeInput<
  GlobalAttributes & ElementAttributes[K]
>;

// HTML-specific Builder aliases used by the element exports.
export type ElementBuilder<K extends NonVoidElementName> = Builder<
  GlobalAttributes & ElementAttributes[K]
>;
export type VoidElementBuilder<K extends VoidElementName> = VoidBuilder<
  GlobalAttributes & ElementAttributes[K]
>;
