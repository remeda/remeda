import type { Prefixes } from "./Prefixes";
import type { Suffixes } from "./Suffixes";

/**
 * The two parts of `T` for functions that split it at a position that isn't
 * known: a prefix and the suffix after it. A union of arrays results in a union
 * of pairs, as both parts come from the one array that was passed in.
 */
export type SplitArray<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown ? [Prefixes<T>, Suffixes<T>] : never;
