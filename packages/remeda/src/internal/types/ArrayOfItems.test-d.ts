import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { ArrayOfItems } from "./ArrayOfItems";

declare function arrayOfItems<T extends readonly unknown[]>(
  data: T,
): ArrayOfItems<T>;

test("empty tuple", () => {
  expectTypeOf(arrayOfItems($typed<[]>())).toEqualTypeOf<never[]>();
});

test("fixed tuple", () => {
  expectTypeOf(arrayOfItems($typed<[1, "a", true]>())).toEqualTypeOf<
    (1 | "a" | true)[]
  >();
});

test("array", () => {
  expectTypeOf(arrayOfItems($typed<number[]>())).toEqualTypeOf<number[]>();
});

test("fixed-elements array", () => {
  expectTypeOf(
    arrayOfItems($typed<[string, ...number[], boolean]>()),
  ).toEqualTypeOf<(string | number | boolean)[]>();
});

test("readonly array", () => {
  expectTypeOf(arrayOfItems($typed<readonly number[]>())).toEqualTypeOf<
    number[]
  >();
});

test("union of arrays", () => {
  expectTypeOf(arrayOfItems($typed<number[] | string[]>())).toEqualTypeOf<
    number[] | string[]
  >();
});

test("union of tuples", () => {
  expectTypeOf(arrayOfItems($typed<[1, 2] | ["a"]>())).toEqualTypeOf<
    (1 | 2)[] | "a"[]
  >();
});
