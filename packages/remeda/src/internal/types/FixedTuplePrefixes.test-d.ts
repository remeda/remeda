import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { FixedTuplePrefixes } from "./FixedTuplePrefixes";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";

declare function fixedTuplePrefixes<T extends readonly unknown[]>(
  data: T,
): FixedTuplePrefixes<T>;

test("empty tuple", () => {
  expectTypeOf(fixedTuplePrefixes($typed<[]>())).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(fixedTuplePrefixes($typed<["a", "b", "c"]>())).toEqualTypeOf<
    [] | ["a"] | ["a", "b"] | ["a", "b", "c"]
  >();
});

test("many items", () => {
  expectTypeOf(
    fixedTuplePrefixes($typed<NTuple<string, 100>>()).length,
  ).toEqualTypeOf<IntRangeInclusive<0, 100>>();
});
