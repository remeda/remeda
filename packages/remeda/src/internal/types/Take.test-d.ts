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

test("fixed-prefix array", () => {
  expectTypeOf(take($typed<[string, boolean, ...number[]]>(), 1)).toEqualTypeOf<
    [string]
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

  test("a branded literal count isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal count.
    const result = take($typed<[1, 2]>(), $typed<Tagged<1, "brand">>());

    expectTypeOf(result).not.toEqualTypeOf<[1]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1?, 2?]>();
  });

  describe("when a count reaches the rest items results are wider than they could be", () => {
    // The output isn't narrowed to the prefixes that can happen, as the
    // narrower type's type-checking cost grows with the count.

    test("longer than the count", () => {
      const result = take($typed<string[]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [] | [string] | [string, string]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<string[]>();
    });

    test("shorter than the count without being the whole input", () => {
      const result = take($typed<[...number[], string]>(), 1);

      expectTypeOf(result).not.toEqualTypeOf<[string] | [number]>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<number[] | [...number[], string]>();
    });

    test("fixed-prefix array", () => {
      const result = take($typed<[string, ...number[]]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<[string] | [string, number]>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[string, ...number[]]>();
    });

    test("optional-prefix array", () => {
      const result = take($typed<[number?, ...boolean[]]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [] | [number] | [number, boolean]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
    });

    test("mixed-prefix array", () => {
      const result = take($typed<[string, number?, ...boolean[]]>(), 3);

      expectTypeOf(result).not.toEqualTypeOf<
        [string] | [string, number] | [string, number, boolean]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<
        [string] | [string, number, ...boolean[]]
      >();
    });

    test("fixed-elements array", () => {
      const result = take($typed<[string, ...number[], boolean]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [string, boolean] | [string, number]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<
        [string, ...number[]] | [string, ...number[], boolean]
      >();
    });
  });
});
