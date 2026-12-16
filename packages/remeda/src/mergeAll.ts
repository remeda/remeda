import type {
  EmptyObject,
  IsNever,
  KeysOfUnion,
  Merge,
  Simplify,
} from "type-fest";
import type { FixedTuplePrefixes } from "./internal/types/FixedTuplePrefixes";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";
import type { TupleParts } from "./internal/types/TupleParts";

type MergeAll<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? IsNever<TupleParts<T>["item"]> extends true
      ? MergeTuple<
          [
            ...TupleParts<T>["required"],
            // Any number of the optional objects might be missing from the
            // end, so each number of present objects is merged on its own.
            ...FixedTuplePrefixes<TupleParts<T>["optional"]>,
            ...TupleParts<T>["suffix"],
          ]
        >
      : // With a rest item we can't tell how many objects are in the array, or
        // which of them is the last to set a field.
        | MergeUnion<ItemOf<T>>
        | (TupleParts<T>["required"] extends readonly []
            ? TupleParts<T>["suffix"] extends readonly []
              ? // With a rest item and no required prefix or suffix the array
                // _could_ be empty, otherwise it can't.
                EmptyObject
              : never
            : never)
    : never;

// Merge a tuple of object types, where props from later objects override
// earlier props.
type MergeTuple<T extends readonly unknown[]> = T extends readonly []
  ? EmptyObject
  : T extends readonly [infer Only]
    ? // We prefer to merge pairs, but when we only have one object we need to
      // convert it to a simple plain object to match the output of the paired
      // merge.
      Simplify<Only>
    : MergeTuple<MergedPairs<T>>;

// Merge a union of object types, where any of them could be the last to set a
// prop. The result is a mapped type, so TypeScript knows it's an object even
// while `T` is still generic.
type MergeUnion<T> = Simplify<
  // On a union, `keyof` only has the props that all of the objects share.
  Pick<T, keyof T> & {
    // The rest of the props are missing from at least one of the objects.
    [Key in Exclude<KeysOfUnion<T>, keyof T>]?: T extends unknown
      ? Key extends keyof T
        ? T[Key]
        : never
      : never;
  }
>;

// Merging the objects one by one nests every merge inside the next one, and a
// long tuple would then exceed TypeScript's instantiation depth limit. Merging
// neighbors halves the tuple on each pass, so the nesting is only logarithmic.
type MergedPairs<
  T extends readonly unknown[],
  Output extends readonly unknown[] = [],
> = T extends readonly [infer First, infer Second, ...infer Remaining]
  ? MergedPairs<Remaining, [...Output, Merge<First, Second>]>
  : // An object left without a pair is the last one, so it stays last.
    [...Output, ...T];

/**
 * Merges a list of objects into a single object.
 *
 * @param objects - The array of objects.
 * @returns A new object merged with all of the objects in the list. If the list is empty, an empty object is returned.
 * @signature
 *    mergeAll(objects)
 * @example
 *    mergeAll([{ a: 1, b: 1 }, { b: 2, c: 3 }, { d: 10 }]) // => { a: 1, b: 2, c: 3, d: 10 }
 *    mergeAll([]) // => {}
 * @dataFirst
 * @category Array
 */
export function mergeAll<T extends TupleInferringArrayOf<object, T>>(
  objects: T,
): MergeAll<T> {
  let out = {};

  for (const item of objects) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Spreading objects always creates an object.
    out = {
      ...out,
      // @ts-expect-error [ts2698] -- The constraint on `T` ensures that `item` is an object, but TypeScript can't tell that while `T` is generic.
      ...item,
    };
  }

  // @ts-expect-error [ts2322, ts2589] -- TypeScript can't follow the loop and ensure that the result satisfies the type.
  return out;
}
