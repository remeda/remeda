import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { only } from "./only";

test("simple array", () => {
  const result = only([] as number[]);

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("simple non-empty array", () => {
  const result = only([1] as [number, ...number[]]);

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("simple tuple", () => {
  const result = only([1, "a"] as [number, string]);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

test("array with more than one item", () => {
  const result = only([1, 2] as [number, number, ...number[]]);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

test("trivial empty array", () => {
  expectTypeOf(only($typed<[]>())).toEqualTypeOf<undefined>();
});

test("array with last", () => {
  const result = only([1] as [...number[], number]);

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("tuple with last", () => {
  const result = only(["a", 1] as [...string[], number]);

  expectTypeOf(result).toEqualTypeOf<number | string | undefined>();
});

test("tuple with two last", () => {
  const result = only(["a", 1, 2] as [...string[], number, number]);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

test("tuple with first and last", () => {
  const result = only([1, "a", 2] as [number, ...string[], number]);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

test("tuple with optional and array", () => {
  const result = only(["a", 1] as [string?, ...number[]]);

  expectTypeOf(result).toEqualTypeOf<string | undefined>();
});

test("tuple with all optional", () => {
  const result = only(["a", 1] as [string?, number?]);

  expectTypeOf(result).toEqualTypeOf<string | undefined>();
});

test("tuple with required and optional", () => {
  const result = only(["a", 1] as [string, number?]);

  expectTypeOf(result).toEqualTypeOf<string | undefined>();
});

test("simple readonly array", () => {
  const result = only([] as readonly number[]);

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("simple non-empty readonly array", () => {
  const result = only([1] as readonly [number, ...number[]]);

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("simple readonly tuple", () => {
  const result = only([1, "a"] as readonly [number, string]);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

test("readonly array with more than one item", () => {
  const result = only([1, 2] as readonly [number, number, ...number[]]);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

test("readonly trivial empty array", () => {
  const result = only([] as const);

  expectTypeOf(result).toEqualTypeOf(undefined);
});

test("readonly array with last", () => {
  const result = only([1] as readonly [...number[], number]);

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("readonly tuple with last", () => {
  const result = only(["a", 1] as readonly [...string[], number]);

  expectTypeOf(result).toEqualTypeOf<number | string | undefined>();
});

test("readonly tuple with optional and array", () => {
  const result = only(["a", 1] as readonly [string?, ...number[]]);

  expectTypeOf(result).toEqualTypeOf<string | undefined>();
});

test("readonly tuple with all optional", () => {
  const result = only(["a", 1] as readonly [string?, number?]);

  expectTypeOf(result).toEqualTypeOf<string | undefined>();
});

// https://github.com/remeda/remeda/issues/1353
test("union of tuple shapes", () => {
  expectTypeOf(only(["a"] as ["a"] | ["b"] | ["c"])).toEqualTypeOf<
    "a" | "b" | "c"
  >();
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(only([1])).toEqualTypeOf<number>();
});
