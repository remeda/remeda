import { expectTypeOf, test, describe } from "vitest";
import { $typed } from "../../../test/$typed";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { Splits } from "./Splits";

declare function splits<
  T extends readonly unknown[],
  Before extends readonly unknown[] = [],
  After extends readonly unknown[] = [],
>(data: T, before?: Before, after?: After): Splits<T, Before, After>;

test("empty tuple", () => {
  expectTypeOf(splits($typed<[]>())).toEqualTypeOf<[[], []]>();
});

test("fixed tuple", () => {
  expectTypeOf(splits($typed<[1, 2, 3]>())).toEqualTypeOf<
    [[], [1, 2, 3]] | [[1], [2, 3]] | [[1, 2], [3]] | [[1, 2, 3], []]
  >();
});

test("optional tuple", () => {
  expectTypeOf(splits($typed<[1?, 2?]>())).toEqualTypeOf<
    [[], [1?, 2?]] | [[1], [2?]] | [[1, 2], []]
  >();
});

test("mixed tuple", () => {
  expectTypeOf(splits($typed<[string, number?]>())).toEqualTypeOf<
    [[], [string, number?]] | [[string], [number?]] | [[string, number], []]
  >();
});

test("array", () => {
  expectTypeOf(splits($typed<number[]>())).toEqualTypeOf<
    [number[], number[]]
  >();
});

test("fixed-prefix array", () => {
  expectTypeOf(splits($typed<[string, ...number[]]>())).toEqualTypeOf<
    [[], [string, ...number[]]] | [[string, ...number[]], number[]]
  >();
});

test("optional-prefix array", () => {
  expectTypeOf(splits($typed<[number?, ...boolean[]]>())).toEqualTypeOf<
    [[], [number?, ...boolean[]]] | [[number, ...boolean[]], boolean[]]
  >();
});

test("mixed-prefix array", () => {
  expectTypeOf(splits($typed<[string, number?, ...boolean[]]>())).toEqualTypeOf<
    | [[], [string, number?, ...boolean[]]]
    | [[string], [number?, ...boolean[]]]
    | [[string, number, ...boolean[]], boolean[]]
  >();
});

test("fixed-suffix array", () => {
  expectTypeOf(splits($typed<[...number[], string]>())).toEqualTypeOf<
    [number[], [...number[], string]] | [[...number[], string], []]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(
    splits($typed<[string, ...number[], boolean, 1]>()),
  ).toEqualTypeOf<
    | [[], [string, ...number[], boolean, 1]]
    | [[string, ...number[]], [...number[], boolean, 1]]
    | [[string, ...number[], boolean], [1]]
    | [[string, ...number[], boolean, 1], []]
  >();
});

test("readonly tuple", () => {
  expectTypeOf(splits($typed<readonly [1, 2]>())).toEqualTypeOf<
    [[], [1, 2]] | [[1], [2]] | [[1, 2], []]
  >();
});

test("union of tuples", () => {
  expectTypeOf(splits($typed<[1, 2] | [3]>())).toEqualTypeOf<
    [[], [1, 2]] | [[1], [2]] | [[1, 2], []] | [[], [3]] | [[3], []]
  >();
});

describe("with before and after params", () => {
  test("items before and after", () => {
    expectTypeOf(
      splits($typed<[1, 2]>(), $typed<[0]>(), $typed<[9]>()),
    ).toEqualTypeOf<[[0], [1, 2, 9]] | [[0, 1], [2, 9]] | [[0, 1, 2], [9]]>();
  });

  test("items before and after an array", () => {
    expectTypeOf(
      splits($typed<number[]>(), $typed<[0]>(), $typed<[9]>()),
    ).toEqualTypeOf<[[0, ...number[]], [...number[], 9]]>();
  });
});

test("long tuple", () => {
  expectTypeOf(splits($typed<NTuple<string, 100>>())[0].length).toEqualTypeOf<
    IntRangeInclusive<0, 100>
  >();
});
