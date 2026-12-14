import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { TupleInferringArray } from "./TupleInferringArray";

declare function tupleInferringArray<T extends TupleInferringArray>(data: T): T;

test("array literal", () => {
  expectTypeOf(tupleInferringArray([1, "a"])).toEqualTypeOf<[number, string]>();
});

test("empty array literal", () => {
  expectTypeOf(tupleInferringArray([])).toEqualTypeOf<[]>();
});

test("array literal of differently-shaped objects", () => {
  expectTypeOf(tupleInferringArray([{ a: 1 }, { a: 2, b: "x" }])).toEqualTypeOf<
    [{ a: number }, { a: number; b: string }]
  >();
});

test("union of array literals", () => {
  expectTypeOf(
    tupleInferringArray($typed<boolean>() ? [1] : ["a", 2]),
  ).toEqualTypeOf<[number] | [string, number]>();
});

test("array", () => {
  expectTypeOf(tupleInferringArray($typed<number[]>())).toEqualTypeOf<
    number[]
  >();
});

test("readonly tuple", () => {
  expectTypeOf(tupleInferringArray($typed<readonly [1, 2]>())).toEqualTypeOf<
    readonly [1, 2]
  >();
});
