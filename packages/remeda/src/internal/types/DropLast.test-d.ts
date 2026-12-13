import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { DropLast } from "./DropLast";

declare function dropLast<T extends readonly unknown[], N extends number>(
  data: T,
  count: N,
): DropLast<T, N>;

test("empty tuple", () => {
  expectTypeOf(dropLast($typed<[]>(), 2)).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(dropLast($typed<[1, 2, 3]>(), 2)).toEqualTypeOf<[1]>();
});

test("optional tuple", () => {
  expectTypeOf(
    dropLast($typed<[string?, number?, boolean?]>(), 1),
  ).toEqualTypeOf<[] | [string] | [string, number]>();
});

test("mixed tuple", () => {
  expectTypeOf(dropLast($typed<[string, number?]>(), 1)).toEqualTypeOf<
    [] | [string]
  >();
});

test("array", () => {
  expectTypeOf(dropLast($typed<number[]>(), 2)).toEqualTypeOf<number[]>();
});

test("fixed-prefix array", () => {
  expectTypeOf(dropLast($typed<[string, ...number[]]>(), 1)).toEqualTypeOf<
    [] | [string, ...number[]]
  >();
});

test("fixed-prefix array, shorter than the required items", () => {
  expectTypeOf(
    dropLast($typed<[string, boolean, ...number[]]>(), 1),
  ).toEqualTypeOf<[string] | [string, boolean, ...number[]]>();
});

test("optional-prefix array", () => {
  expectTypeOf(dropLast($typed<[number?, ...boolean[]]>(), 1)).toEqualTypeOf<
    [] | [number, ...boolean[]]
  >();
});

test("mixed-prefix array", () => {
  expectTypeOf(
    dropLast($typed<[string, number?, ...boolean[]]>(), 1),
  ).toEqualTypeOf<[] | [string] | [string, number, ...boolean[]]>();
});

test("fixed-suffix array", () => {
  expectTypeOf(dropLast($typed<[...number[], string]>(), 1)).toEqualTypeOf<
    number[]
  >();
});

test("fixed-suffix array with several suffix items", () => {
  expectTypeOf(
    dropLast($typed<[...number[], string, boolean]>(), 1),
  ).toEqualTypeOf<[...number[], string]>();
});

test("fixed-suffix array, reaching the rest items", () => {
  expectTypeOf(dropLast($typed<[...number[], string]>(), 2)).toEqualTypeOf<
    number[]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(
    dropLast($typed<[string, ...number[], boolean]>(), 2),
  ).toEqualTypeOf<[] | [string, ...number[]]>();
});

test("readonly tuple", () => {
  expectTypeOf(dropLast($typed<readonly [1, 2, 3]>(), 2)).toEqualTypeOf<[1]>();
});

test("union of tuples", () => {
  expectTypeOf(dropLast($typed<[1, 2, 3] | ["a", "b"]>(), 1)).toEqualTypeOf<
    [1, 2] | ["a"]
  >();
});

test("tagged tuple", () => {
  expectTypeOf(
    dropLast($typed<Tagged<[number, string], "brand">>(), 1),
  ).toEqualTypeOf<[number]>();
});

describe("count", () => {
  test("zero", () => {
    expectTypeOf(dropLast($typed<readonly [1, 2]>(), 0)).toEqualTypeOf<
      [1, 2]
    >();
  });

  test("beyond the tuple's length", () => {
    expectTypeOf(dropLast($typed<[1, 2]>(), 5)).toEqualTypeOf<[]>();
  });

  test("negative", () => {
    expectTypeOf(dropLast($typed<readonly [1, 2]>(), -1)).toEqualTypeOf<
      [1, 2]
    >();
  });

  test("negative and not an integer", () => {
    expectTypeOf(dropLast($typed<readonly [1, 2]>(), -1.5)).toEqualTypeOf<
      [1, 2]
    >();
  });

  test("not a literal", () => {
    expectTypeOf(dropLast($typed<[1, 2]>(), $typed<number>())).toEqualTypeOf<
      [1?, 2?]
    >();
  });

  test("branded", () => {
    expectTypeOf(
      dropLast($typed<[1, 2]>(), $typed<Tagged<number, "brand">>()),
    ).toEqualTypeOf<[1?, 2?]>();
  });

  test("union", () => {
    expectTypeOf(dropLast($typed<[1, 2, 3]>(), $typed<1 | 2>())).toEqualTypeOf<
      [1, 2] | [1]
    >();
  });
});

describe("known issues!", () => {
  test("a non-integer count isn't rounded up", () => {
    // The runtime rounds the count up, as an item can't be dropped partially,
    // but only an integer literal count is computed exactly; any other count
    // gets the output of a non-literal one.
    const result = dropLast($typed<[1, 2]>(), 1.5);

    expectTypeOf(result).not.toEqualTypeOf<[]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1?, 2?]>();
  });

  test("a branded literal count isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal count.
    const result = dropLast($typed<[1, 2]>(), $typed<Tagged<1, "brand">>());

    expectTypeOf(result).not.toEqualTypeOf<[1]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1?, 2?]>();
  });
});
