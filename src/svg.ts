// rivet/src/svg — typed SVG builders.
//
// SVG elements share the `Html` brand and rendering machinery with HTML, but:
//   - Self-close when content is empty (`<rect/>` instead of `<rect></rect>`).
//   - Use SVG-specific attribute typing (presentation attrs, viewBox, etc).
//   - Keep wire-name attribute keys (e.g. `"stroke-width"`, not camelCase).

import { makeTag } from "./runtime";
import type { AttributeValue, Builder, ClassValue, Html, Loose, StyleValue } from "./types";

// Shorthand
type S = string | null | undefined;
type SN = string | number | null | undefined;

// ============================================================================
// Enumerated unions
// ============================================================================

type Length = SN;
type Paint = Loose<"none" | "currentColor" | "inherit">;
type FillRule = "nonzero" | "evenodd" | "inherit";
type LineCap = "butt" | "round" | "square";
type LineJoin = "miter" | "round" | "bevel" | "arcs" | "miter-clip";
type Visibility = "visible" | "hidden" | "collapse";
type PreserveAspectRatio = Loose<
  | "none"
  | "xMinYMin"
  | "xMidYMin"
  | "xMaxYMin"
  | "xMinYMid"
  | "xMidYMid"
  | "xMaxYMid"
  | "xMinYMax"
  | "xMidYMax"
  | "xMaxYMax"
>;

// ============================================================================
// Shared attribute groups
// ============================================================================

/** Presentation attributes (most SVG elements). */
interface SvgPresentation {
  fill?: Paint;
  "fill-opacity"?: SN;
  "fill-rule"?: FillRule;
  stroke?: Paint;
  "stroke-width"?: Length;
  "stroke-linecap"?: LineCap;
  "stroke-linejoin"?: LineJoin;
  "stroke-miterlimit"?: SN;
  "stroke-dasharray"?: SN;
  "stroke-dashoffset"?: SN;
  "stroke-opacity"?: SN;
  opacity?: SN;
  visibility?: Visibility;
  display?: S;
  cursor?: S;
  "pointer-events"?: Loose<
    | "visiblePainted"
    | "visibleFill"
    | "visibleStroke"
    | "visible"
    | "painted"
    | "fill"
    | "stroke"
    | "all"
    | "none"
  >;
  color?: S;
  "color-interpolation"?: "auto" | "sRGB" | "linearRGB";
  "vector-effect"?: Loose<"none" | "non-scaling-stroke">;
  "shape-rendering"?: "auto" | "optimizeSpeed" | "crispEdges" | "geometricPrecision" | "inherit";
}

/** Text-specific presentation. */
interface SvgTextPresentation {
  "font-family"?: S;
  "font-size"?: SN;
  "font-style"?: Loose<"normal" | "italic" | "oblique">;
  "font-weight"?: Loose<"normal" | "bold" | "bolder" | "lighter">;
  "text-anchor"?: "start" | "middle" | "end";
  "dominant-baseline"?: Loose<
    | "auto"
    | "middle"
    | "central"
    | "hanging"
    | "alphabetic"
    | "ideographic"
    | "text-top"
    | "text-bottom"
  >;
  "letter-spacing"?: SN;
  "word-spacing"?: SN;
  "text-decoration"?: S;
}

/** Common to almost every SVG element. */
interface SvgGlobal {
  id?: SN;
  class?: ClassValue;
  style?: StyleValue;
  transform?: S;
  tabindex?: SN;
  lang?: S;
  role?: S;
  readonly [attribute: `aria-${string}`]: AttributeValue;
  readonly [attribute: `data-${string}`]: AttributeValue;
}

// ============================================================================
// Per-element attributes
// ============================================================================

interface SvgRootAttributes extends SvgGlobal, SvgPresentation {
  width?: Length;
  height?: Length;
  viewBox?: S;
  preserveAspectRatio?: PreserveAspectRatio;
  xmlns?: S;
  "xmlns:xlink"?: S;
  version?: S;
}

interface SvgGroupAttributes extends SvgGlobal, SvgPresentation, SvgTextPresentation {}

interface SvgDefsAttributes extends SvgGlobal {}

interface SvgSymbolAttributes extends SvgGlobal, SvgPresentation {
  viewBox?: S;
  preserveAspectRatio?: PreserveAspectRatio;
  refX?: SN;
  refY?: SN;
}

interface SvgUseAttributes extends SvgGlobal, SvgPresentation {
  href?: S;
  x?: SN;
  y?: SN;
  width?: Length;
  height?: Length;
}

interface SvgViewAttributes extends SvgGlobal {
  viewBox?: S;
  preserveAspectRatio?: PreserveAspectRatio;
}

interface SvgMarkerAttributes extends SvgGlobal, SvgPresentation {
  markerHeight?: SN;
  markerWidth?: SN;
  markerUnits?: "userSpaceOnUse" | "strokeWidth";
  orient?: Loose<"auto" | "auto-start-reverse">;
  refX?: SN;
  refY?: SN;
  viewBox?: S;
}

interface SvgCircleAttributes extends SvgGlobal, SvgPresentation {
  cx?: SN;
  cy?: SN;
  r?: SN;
  pathLength?: SN;
}

interface SvgEllipseAttributes extends SvgGlobal, SvgPresentation {
  cx?: SN;
  cy?: SN;
  rx?: SN;
  ry?: SN;
  pathLength?: SN;
}

interface SvgLineAttributes extends SvgGlobal, SvgPresentation {
  x1?: SN;
  y1?: SN;
  x2?: SN;
  y2?: SN;
  pathLength?: SN;
}

interface SvgPathAttributes extends SvgGlobal, SvgPresentation {
  d?: S;
  pathLength?: SN;
}

interface SvgPolyAttributes extends SvgGlobal, SvgPresentation {
  points?: S;
  pathLength?: SN;
}

interface SvgRectAttributes extends SvgGlobal, SvgPresentation {
  x?: SN;
  y?: SN;
  width?: Length;
  height?: Length;
  rx?: SN;
  ry?: SN;
  pathLength?: SN;
}

interface SvgTextAttributes extends SvgGlobal, SvgPresentation, SvgTextPresentation {
  x?: SN;
  y?: SN;
  dx?: SN;
  dy?: SN;
  rotate?: SN;
  textLength?: SN;
  lengthAdjust?: "spacing" | "spacingAndGlyphs";
}

interface SvgTspanAttributes extends SvgTextAttributes {}

interface SvgTextPathAttributes extends SvgGlobal, SvgPresentation, SvgTextPresentation {
  href?: S;
  startOffset?: SN;
  method?: "align" | "stretch";
  spacing?: "auto" | "exact";
  side?: "left" | "right";
  textLength?: SN;
  lengthAdjust?: "spacing" | "spacingAndGlyphs";
}

interface SvgImageAttributes extends SvgGlobal, SvgPresentation {
  href?: S;
  x?: SN;
  y?: SN;
  width?: Length;
  height?: Length;
  preserveAspectRatio?: PreserveAspectRatio;
  crossorigin?: "" | "anonymous" | "use-credentials";
  decoding?: "sync" | "async" | "auto";
}

interface SvgForeignObjectAttributes extends SvgGlobal, SvgPresentation {
  x?: SN;
  y?: SN;
  width?: Length;
  height?: Length;
}

interface SvgGradientAttributes extends SvgGlobal {
  gradientUnits?: "userSpaceOnUse" | "objectBoundingBox";
  gradientTransform?: S;
  spreadMethod?: "pad" | "reflect" | "repeat";
  href?: S;
}

interface SvgLinearGradientAttributes extends SvgGradientAttributes {
  x1?: SN;
  y1?: SN;
  x2?: SN;
  y2?: SN;
}

interface SvgRadialGradientAttributes extends SvgGradientAttributes {
  cx?: SN;
  cy?: SN;
  r?: SN;
  fr?: SN;
  fx?: SN;
  fy?: SN;
}

interface SvgStopAttributes extends SvgGlobal {
  offset?: SN;
  "stop-color"?: Paint;
  "stop-opacity"?: SN;
}

interface SvgPatternAttributes extends SvgGlobal, SvgPresentation {
  x?: SN;
  y?: SN;
  width?: Length;
  height?: Length;
  patternUnits?: "userSpaceOnUse" | "objectBoundingBox";
  patternContentUnits?: "userSpaceOnUse" | "objectBoundingBox";
  patternTransform?: S;
  preserveAspectRatio?: PreserveAspectRatio;
  viewBox?: S;
  href?: S;
}

interface SvgMaskAttributes extends SvgGlobal, SvgPresentation {
  x?: SN;
  y?: SN;
  width?: Length;
  height?: Length;
  maskUnits?: "userSpaceOnUse" | "objectBoundingBox";
  maskContentUnits?: "userSpaceOnUse" | "objectBoundingBox";
}

interface SvgClipPathAttributes extends SvgGlobal, SvgPresentation {
  clipPathUnits?: "userSpaceOnUse" | "objectBoundingBox";
}

interface SvgTitleAttributes extends SvgGlobal {}
interface SvgDescAttributes extends SvgGlobal {}

// ============================================================================
// Element exports — self-close when empty.
// ============================================================================

const svgTag = <Attrs extends object>(name: string): Builder<Attrs> => makeTag<Attrs>(name, true);

export const svg: Builder<SvgRootAttributes> = svgTag("svg");
export const g: Builder<SvgGroupAttributes> = svgTag("g");
export const defs: Builder<SvgDefsAttributes> = svgTag("defs");
export const symbol: Builder<SvgSymbolAttributes> = svgTag("symbol");
export const use: Builder<SvgUseAttributes> = svgTag("use");
export const view: Builder<SvgViewAttributes> = svgTag("view");
export const marker: Builder<SvgMarkerAttributes> = svgTag("marker");

export const circle: Builder<SvgCircleAttributes> = svgTag("circle");
export const ellipse: Builder<SvgEllipseAttributes> = svgTag("ellipse");
export const line: Builder<SvgLineAttributes> = svgTag("line");
export const path: Builder<SvgPathAttributes> = svgTag("path");
export const polygon: Builder<SvgPolyAttributes> = svgTag("polygon");
export const polyline: Builder<SvgPolyAttributes> = svgTag("polyline");
export const rect: Builder<SvgRectAttributes> = svgTag("rect");

export const text: Builder<SvgTextAttributes> = svgTag("text");
export const tspan: Builder<SvgTspanAttributes> = svgTag("tspan");
export const textPath: Builder<SvgTextPathAttributes> = svgTag("textPath");

export const image: Builder<SvgImageAttributes> = svgTag("image");
export const foreignObject: Builder<SvgForeignObjectAttributes> = svgTag("foreignObject");

export const linearGradient: Builder<SvgLinearGradientAttributes> = svgTag("linearGradient");
export const radialGradient: Builder<SvgRadialGradientAttributes> = svgTag("radialGradient");
export const stop: Builder<SvgStopAttributes> = svgTag("stop");

export const pattern: Builder<SvgPatternAttributes> = svgTag("pattern");
export const mask: Builder<SvgMaskAttributes> = svgTag("mask");
export const clipPath: Builder<SvgClipPathAttributes> = svgTag("clipPath");

export const title: Builder<SvgTitleAttributes> = svgTag("title");
export const desc: Builder<SvgDescAttributes> = svgTag("desc");

// Re-export Html so single-import SVG callers don't need a second import.
export type { Html };
