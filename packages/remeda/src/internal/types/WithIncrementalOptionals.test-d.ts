import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { WithIncrementalOptionals } from "./WithIncrementalOptionals";

declare function withIncrementalOptionals<
  T extends readonly unknown[],
  Optional,
>(data: T, optional: Optional): WithIncrementalOptionals<T, Optional>;

test("no optional items", () => {
  expectTypeOf(
    withIncrementalOptionals($typed<["a", "b"]>(), $typed<[]>()),
  ).toEqualTypeOf<["a", "b"]>();
});

test("no required items", () => {
  expectTypeOf(
    withIncrementalOptionals($typed<[]>(), $typed<["a", "b"]>()),
  ).toEqualTypeOf<[] | ["a"] | ["a", "b"]>();
});

test("required and optional items", () => {
  expectTypeOf(
    withIncrementalOptionals($typed<["a", "b"]>(), $typed<["c", "d"]>()),
  ).toEqualTypeOf<["a", "b"] | ["a", "b", "c"] | ["a", "b", "c", "d"]>();
});

test("many optional items", () => {
  expectTypeOf(
    withIncrementalOptionals($typed<[]>(), $typed<NTuple<string, 100>>())
      .length,
  ).toEqualTypeOf<IntRangeInclusive<0, 100>>();
});
