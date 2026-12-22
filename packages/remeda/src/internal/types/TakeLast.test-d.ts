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

test("fixed-suffix array", () => {
  expectTypeOf(
    takeLast($typed<[...number[], string, boolean]>(), 1),
  ).toEqualTypeOf<[boolean]>();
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

  test("a branded literal count isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal count.
    const result = takeLast($typed<[1, 2]>(), $typed<Tagged<1, "brand">>());

    expectTypeOf(result).not.toEqualTypeOf<[2]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1, 2] | [2] | []>();
  });

  describe("when a count reaches the rest items results are wider than they could be", () => {
    // The output isn't narrowed to the suffixes that can happen, as the
    // narrower type's type-checking cost grows with the count.

    test("longer than the count", () => {
      const result = takeLast($typed<string[]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [] | [string] | [string, string]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<string[]>();
    });

    test("shorter than the count without being the whole input", () => {
      const result = takeLast($typed<[string, ...number[]]>(), 1);

      expectTypeOf(result).not.toEqualTypeOf<[string] | [number]>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[string, ...number[]] | number[]>();
    });

    test("optional-prefix array", () => {
      const result = takeLast($typed<[number?, ...boolean[]]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [] | [number] | [number, boolean] | [boolean, boolean]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[number, ...boolean[]] | boolean[]>();
    });

    test("fixed-suffix array", () => {
      const result = takeLast($typed<[...number[], string]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<[string] | [number, string]>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[...number[], string]>();
    });

    test("fixed-elements array", () => {
      const result = takeLast($typed<[string, ...number[], boolean]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [string, boolean] | [number, boolean]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<
        [string, ...number[], boolean] | [...number[], boolean]
      >();
    });
  });
});
