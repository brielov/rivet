// rivet/src/types — foundational public types.
//
// Everything here is structural and namespace-free. HTML- and SVG-specific
// attribute shapes live in `./attributes` and `./svg`, respectively.

// ============================================================================
// Brand
// ============================================================================

export const HTML_SYMBOL: unique symbol = Symbol.for("rivet.Html");

export interface Html {
  readonly [HTML_SYMBOL]: string;
}

// ============================================================================
// Value types
// ============================================================================

export type AttributeValue = string | number | boolean | null | undefined;

interface ClassDictionary {
  readonly [name: string]: ClassValue;
}
interface ClassArray extends ReadonlyArray<ClassValue> {}
export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassDictionary
  | ClassArray;

interface StyleDictionary {
  readonly [property: string]: string | number | null | undefined;
}
export type StyleValue = string | StyleDictionary | null | undefined;

type Child = string | number | Html | null | undefined | false;
export type ChildInput = Child | readonly ChildInput[];

// ============================================================================
// Branding & builder shapes
// ============================================================================

/**
 * Brand attribute objects so the call-overload discriminator can reject
 * arrays and Html values from the attribute slot at the type level.
 *
 * Internal: consumers should reference `Builder<Attrs>`, not this helper.
 */
export type AttributeInput<T> = T & {
  readonly length?: never;
  readonly [HTML_SYMBOL]?: never;
};

/**
 * Generic non-void builder. Used by HTML elements, SVG elements, and custom
 * elements alike. The full attribute shape (including any "global" attrs)
 * is the `Attrs` type parameter — composition is the caller's responsibility.
 */
export interface Builder<Attrs extends object> {
  (): Html;
  (child: ChildInput): Html;
  (attrs: AttributeInput<Attrs>): Html;
  (attrs: AttributeInput<Attrs>, child: ChildInput): Html;
}

/** Generic void builder — no children at the type level. Internal. */
export interface VoidBuilder<Attrs extends object> {
  (): Html;
  (attrs: AttributeInput<Attrs>): Html;
}

// ============================================================================
// Loose-union helper
// ============================================================================

/** Allow literal autocompletion while still permitting any string. Internal. */
export type Loose<T extends string> = T | (string & {});
