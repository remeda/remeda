import { expectTypeOf, test } from "vitest";
import type { ArrayIndices } from "./ArrayIndices";

declare function arrayIndices<T extends readonly unknown[]>(
  data: T,
): ArrayIndices<T>;

test("empty tuple", () => {
  expectTypeOf(arrayIndices([] as [])).toBeNever();
});

test("tuple", () => {
  expectTypeOf(arrayIndices([1, 2, 3] as [1, 2, 3])).toEqualTypeOf<0 | 1 | 2>();
});

test("readonly tuple", () => {
  expectTypeOf(arrayIndices([1, 2] as readonly [1, 2])).toEqualTypeOf<0 | 1>();
});

test("optional elements", () => {
  expectTypeOf(arrayIndices([1] as [1, 2?, 3?])).toEqualTypeOf<0 | 1 | 2>();
});

test("array", () => {
  expectTypeOf(arrayIndices([] as string[])).toEqualTypeOf<number>();
});

test("tuple with a rest element", () => {
  expectTypeOf(arrayIndices([1] as [1, ...string[]])).toEqualTypeOf<number>();
});

test("union of tuples", () => {
  expectTypeOf(arrayIndices([1] as [1] | [1, 2, 3])).toEqualTypeOf<0 | 1 | 2>();
});
