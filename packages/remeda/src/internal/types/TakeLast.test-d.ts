import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { TakeLast } from "./TakeLast";

declare function takeLast<T extends readonly unknown[], N extends number>(
  data: T,
  count: N,
): TakeLast<T, N>;

test("empty tuple", () => {
  expectTypeOf(takeLast($typed<[]>(), 2)).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(takeLast($typed<[1, 2, 3]>(), 2)).toEqualTypeOf<[2, 3]>();
});

test("optional tuple", () => {
  expectTypeOf(
    takeLast($typed<[string?, number?, boolean?]>(), 2),
  ).toEqualTypeOf<[] | [string] | [string, number] | [number, boolean]>();
});

test("mixed tuple", () => {
  expectTypeOf(takeLast($typed<[string, number?]>(), 1)).toEqualTypeOf<
    [string] | [number]
  >();
});

test("array", () => {
  expectTypeOf(takeLast($typed<number[]>(), 2)).toEqualTypeOf<number[]>();
});

test("fixed-prefix array", () => {
  expectTypeOf(takeLast($typed<[string, ...number[]]>(), 2)).toEqualTypeOf<
    [string, ...number[]] | number[]
  >();
});

test("optional-prefix array", () => {
  expectTypeOf(takeLast($typed<[number?, ...boolean[]]>(), 2)).toEqualTypeOf<
    [number, ...boolean[]] | boolean[]
  >();
});

test("fixed-suffix array", () => {
  expectTypeOf(
    takeLast($typed<[...number[], string, boolean]>(), 1),
  ).toEqualTypeOf<[boolean]>();
});

test("fixed-suffix array, reaching the rest items", () => {
  expectTypeOf(takeLast($typed<[...number[], string]>(), 2)).toEqualTypeOf<
    [...number[], string]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(
    takeLast($typed<[string, ...number[], boolean]>(), 2),
  ).toEqualTypeOf<[string, ...number[], boolean] | [...number[], boolean]>();
});

test("readonly tuple", () => {
  expectTypeOf(takeLast($typed<readonly [1, 2, 3]>(), 2)).toEqualTypeOf<
    [2, 3]
  >();
});

test("union of tuples", () => {
  expectTypeOf(takeLast($typed<[1, 2, 3] | ["a", "b"]>(), 1)).toEqualTypeOf<
    [3] | ["b"]
  >();
});

describe("count", () => {
  test("zero", () => {
    expectTypeOf(takeLast($typed<[1, 2]>(), 0)).toEqualTypeOf<[]>();
  });

  test("beyond the tuple's length", () => {
    expectTypeOf(takeLast($typed<[1, 2]>(), 5)).toEqualTypeOf<[1, 2]>();
  });

  test("negative", () => {
    expectTypeOf(takeLast($typed<[1, 2]>(), -1)).toEqualTypeOf<[]>();
  });

  test("negative and not an integer", () => {
    expectTypeOf(takeLast($typed<[1, 2]>(), -1.5)).toEqualTypeOf<[]>();
  });

  test("not a literal", () => {
    expectTypeOf(takeLast($typed<[1, 2]>(), $typed<number>())).toEqualTypeOf<
      [1, 2] | [2] | []
    >();
  });

  test("branded", () => {
    expectTypeOf(
      takeLast($typed<[1, 2]>(), $typed<Tagged<number, "brand">>()),
    ).toEqualTypeOf<[1, 2] | [2] | []>();
  });

  test("branded literal", () => {
    expectTypeOf(
      takeLast($typed<[1, 2]>(), $typed<Tagged<1, "brand">>()),
    ).toEqualTypeOf<[2]>();
  });

  test("union", () => {
    expectTypeOf(takeLast($typed<[1, 2, 3]>(), $typed<1 | 2>())).toEqualTypeOf<
      [3] | [2, 3]
    >();
  });
});

describe("known issues!", () => {
  test("a non-integer count isn't rounded up", () => {
    // The runtime rounds the count up, but only an integer literal count is
    // computed exactly; any other count gets the output of a non-literal one.
    const result = takeLast($typed<[1, 2]>(), 1.5);

    expectTypeOf(result).not.toEqualTypeOf<[1, 2]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1, 2] | [2] | []>();
  });
});
