import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { Take } from "./Take";

declare function take<T extends readonly unknown[], N extends number>(
  data: T,
  count: N,
): Take<T, N>;

test("empty tuple", () => {
  expectTypeOf(take($typed<[]>(), 2)).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(take($typed<[1, 2, 3]>(), 2)).toEqualTypeOf<[1, 2]>();
});

test("optional tuple", () => {
  expectTypeOf(take($typed<[string?, number?, boolean?]>(), 2)).toEqualTypeOf<
    [] | [string] | [string, number]
  >();
});

test("mixed tuple", () => {
  expectTypeOf(take($typed<[string, number?, boolean?]>(), 2)).toEqualTypeOf<
    [string] | [string, number]
  >();
});

test("array", () => {
  expectTypeOf(take($typed<number[]>(), 2)).toEqualTypeOf<number[]>();
});

test("fixed-prefix array", () => {
  expectTypeOf(take($typed<[string, boolean, ...number[]]>(), 1)).toEqualTypeOf<
    [string]
  >();
});

test("fixed-prefix array, reaching the rest items", () => {
  expectTypeOf(take($typed<[string, ...number[]]>(), 2)).toEqualTypeOf<
    [string, ...number[]]
  >();
});

test("optional-prefix array", () => {
  expectTypeOf(take($typed<[number?, ...boolean[]]>(), 2)).toEqualTypeOf<
    [] | [number, ...boolean[]]
  >();
});

test("mixed-prefix array", () => {
  expectTypeOf(
    take($typed<[string, number?, ...boolean[]]>(), 3),
  ).toEqualTypeOf<[string] | [string, number, ...boolean[]]>();
});

test("fixed-suffix array", () => {
  expectTypeOf(take($typed<[...number[], string]>(), 2)).toEqualTypeOf<
    number[] | [...number[], string]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(take($typed<[string, ...number[], boolean]>(), 2)).toEqualTypeOf<
    [string, ...number[]] | [string, ...number[], boolean]
  >();
});

test("readonly tuple", () => {
  expectTypeOf(take($typed<readonly [1, 2, 3]>(), 2)).toEqualTypeOf<[1, 2]>();
});

test("union of tuples", () => {
  expectTypeOf(take($typed<[1, 2, 3] | ["a", "b"]>(), 1)).toEqualTypeOf<
    [1] | ["a"]
  >();
});

test("long optional tuple", () => {
  expectTypeOf(
    take($typed<Partial<NTuple<string, 100>>>(), 100).length,
  ).toEqualTypeOf<IntRangeInclusive<0, 100>>();
});

describe("count", () => {
  test("zero", () => {
    expectTypeOf(take($typed<[1, 2]>(), 0)).toEqualTypeOf<[]>();
  });

  test("beyond the tuple's length", () => {
    expectTypeOf(take($typed<[1, 2]>(), 5)).toEqualTypeOf<[1, 2]>();
  });

  test("negative", () => {
    expectTypeOf(take($typed<[1, 2]>(), -1)).toEqualTypeOf<[]>();
  });

  test("negative and not an integer", () => {
    expectTypeOf(take($typed<[1, 2]>(), -1.5)).toEqualTypeOf<[]>();
  });

  test("not a literal", () => {
    expectTypeOf(take($typed<[1, 2]>(), $typed<number>())).toEqualTypeOf<
      [1?, 2?]
    >();
  });

  test("branded", () => {
    expectTypeOf(
      take($typed<[1, 2]>(), $typed<Tagged<number, "brand">>()),
    ).toEqualTypeOf<[1?, 2?]>();
  });

  test("branded literal", () => {
    expectTypeOf(
      take($typed<[1, 2]>(), $typed<Tagged<1, "brand">>()),
    ).toEqualTypeOf<[1]>();
  });

  test("union", () => {
    expectTypeOf(take($typed<[1, 2, 3]>(), $typed<1 | 2>())).toEqualTypeOf<
      [1] | [1, 2]
    >();
  });
});

describe("known issues!", () => {
  test("a non-integer count isn't truncated", () => {
    // The runtime truncates the count, like `slice` does, but only an integer
    // literal count is computed exactly; any other count gets the output of a
    // non-literal one.
    const result = take($typed<[1, 2]>(), 1.5);

    expectTypeOf(result).not.toEqualTypeOf<[1]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1?, 2?]>();
  });
});
