import { expectTypeOf, test } from "vitest";
import type { TupleInferringShape } from "./TupleInferringShape";

declare function numbers<T extends TupleInferringShape<T, number>>(data: T): T;

test("infers tuples", () => {
  expectTypeOf(numbers([1, 2])).toEqualTypeOf<[number, number]>();
});

test("empty tuple", () => {
  expectTypeOf(numbers([])).toEqualTypeOf<[]>();
});

test("array", () => {
  expectTypeOf(numbers([] as number[])).toEqualTypeOf<number[]>();
});

test("readonly tuple", () => {
  expectTypeOf(numbers([1, 2] as const)).toEqualTypeOf<readonly [1, 2]>();
});

test("optional items", () => {
  expectTypeOf(numbers([] as [1?, 2?])).toEqualTypeOf<[1?, 2?]>();
});

test("required and optional items", () => {
  expectTypeOf(numbers([1] as [1, 2?])).toEqualTypeOf<[1, 2?]>();
});

test("rejects items of another type", () => {
  // @ts-expect-error [ts2322] -- strings aren't numbers.
  numbers(["a"]);
});

test("rejects arrays that can hold undefined", () => {
  // @ts-expect-error [ts2345] -- `undefined` isn't a number.
  numbers([] as (number | undefined)[]);
});

test("rejects optional items that can be undefined", () => {
  // @ts-expect-error [ts2379] -- `undefined` isn't a number.
  numbers([] as [(number | undefined)?]);
});

test("rejects objects", () => {
  // @ts-expect-error [ts2322] -- not an array.
  numbers({ a: 1 });
});
