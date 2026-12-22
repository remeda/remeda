import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { NonRefinedFilteredArray } from "./NonRefinedFilteredArray";

declare function nonRefinedFilteredArray<
  T extends readonly unknown[],
  IsItemIncluded,
>(
  data: T,
  isItemIncluded: IsItemIncluded,
): NonRefinedFilteredArray<T, IsItemIncluded>;

test("any item might be included", () => {
  expectTypeOf(
    nonRefinedFilteredArray($typed<[1, "a"]>(), $typed<boolean>()),
  ).toEqualTypeOf<(1 | "a")[]>();
});

test("any item might be included, union of arrays", () => {
  expectTypeOf(
    nonRefinedFilteredArray($typed<number[] | string[]>(), $typed<boolean>()),
  ).toEqualTypeOf<number[] | string[]>();
});

test("every item is included", () => {
  expectTypeOf(
    nonRefinedFilteredArray($typed<readonly [1, "a"]>(), $typed<true>()),
  ).toEqualTypeOf<[1, "a"]>();
});

test("no item is included", () => {
  expectTypeOf(
    nonRefinedFilteredArray($typed<[1, "a"]>(), $typed<false>()),
  ).toEqualTypeOf<[]>();
});
