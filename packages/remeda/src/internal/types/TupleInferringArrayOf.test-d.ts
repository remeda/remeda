import type { Tagged } from "type-fest";
import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { TupleInferringArrayOf } from "./TupleInferringArrayOf";

interface Numbers extends ReadonlyArray<number> {
  readonly unit: string;
}

declare class NumberList extends Array<number> {
  public unit: string;
}

declare function numbers<T extends TupleInferringArrayOf<number, T>>(
  data: T,
): T;

declare function numbersOrStrings<
  T extends TupleInferringArrayOf<number | string, T>,
>(data: T): T;

test("infers tuples", () => {
  expectTypeOf(numbers([1, 2])).toEqualTypeOf<[number, number]>();
});

test("union item type", () => {
  expectTypeOf(numbersOrStrings([1, "a"])).toEqualTypeOf<[number, string]>();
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

test("tagged array", () => {
  expectTypeOf(numbers($typed<Tagged<number[], "brand">>())).toEqualTypeOf<
    Tagged<number[], "brand">
  >();
});

test("interface that extends an array", () => {
  expectTypeOf(numbers($typed<Numbers>())).toEqualTypeOf<Numbers>();
});

test("class that extends an array", () => {
  expectTypeOf(numbers($typed<NumberList>())).toEqualTypeOf<NumberList>();
});

test("rejects items of another type", () => {
  // @ts-expect-error [ts2322] -- strings aren't numbers.
  numbers(["a"]);
});

test("rejects tagged arrays of another type", () => {
  // @ts-expect-error [ts2345] -- strings aren't numbers.
  numbers($typed<Tagged<string[], "brand">>());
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
