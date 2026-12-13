import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { Drop } from "./Drop";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { Prefixes } from "./Prefixes";

declare function drop<T extends readonly unknown[], N extends number>(
  data: T,
  count: N,
): Drop<T, N>;

test("empty tuple", () => {
  expectTypeOf(drop($typed<[]>(), 2)).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(drop($typed<[1, 2, 3]>(), 2)).toEqualTypeOf<[3]>();
});

test("optional tuple", () => {
  expectTypeOf(drop($typed<[string?, number?, boolean?]>(), 1)).toEqualTypeOf<
    [number?, boolean?]
  >();
});

test("mixed tuple", () => {
  expectTypeOf(drop($typed<[string, number?, boolean?]>(), 2)).toEqualTypeOf<
    [boolean?]
  >();
});

test("array", () => {
  expectTypeOf(drop($typed<number[]>(), 2)).toEqualTypeOf<number[]>();
});

test("fixed-prefix array", () => {
  expectTypeOf(drop($typed<[string, boolean, ...number[]]>(), 1)).toEqualTypeOf<
    [boolean, ...number[]]
  >();
});

test("fixed-prefix array, reaching the rest items", () => {
  expectTypeOf(drop($typed<[string, ...number[]]>(), 2)).toEqualTypeOf<
    number[]
  >();
});

test("optional-prefix array", () => {
  expectTypeOf(drop($typed<[number?, ...boolean[]]>(), 1)).toEqualTypeOf<
    boolean[]
  >();
});

test("mixed-prefix array", () => {
  expectTypeOf(
    drop($typed<[string, number?, ...boolean[]]>(), 1),
  ).toEqualTypeOf<[number?, ...boolean[]]>();
});

test("fixed-suffix array", () => {
  expectTypeOf(drop($typed<[...number[], string]>(), 1)).toEqualTypeOf<
    [...number[], string] | []
  >();
});

test("fixed-suffix array with several suffix items", () => {
  expectTypeOf(drop($typed<[...number[], string, boolean]>(), 1)).toEqualTypeOf<
    [...number[], string, boolean] | [boolean]
  >();
});

test("fixed-suffix array, beyond the suffix", () => {
  expectTypeOf(drop($typed<[...number[], string]>(), 2)).toEqualTypeOf<
    [...number[], string] | []
  >();
});

describe("fixed-elements array", () => {
  test("within the prefix", () => {
    expectTypeOf(
      drop($typed<["a", "b", ...number[], "c", "d"]>(), 1),
    ).toEqualTypeOf<["b", ...number[], "c", "d"]>();
  });

  test("the whole prefix", () => {
    expectTypeOf(
      drop($typed<["a", "b", ...number[], "c", "d"]>(), 2),
    ).toEqualTypeOf<[...number[], "c", "d"]>();
  });

  test("reaching the suffix", () => {
    expectTypeOf(
      drop($typed<["a", "b", ...number[], "c", "d"]>(), 3),
    ).toEqualTypeOf<[...number[], "c", "d"] | ["d"]>();
  });

  test("the whole prefix and suffix", () => {
    expectTypeOf(
      drop($typed<["a", "b", ...number[], "c", "d"]>(), 4),
    ).toEqualTypeOf<[...number[], "c", "d"] | ["d"] | []>();
  });

  test("beyond the prefix and suffix", () => {
    expectTypeOf(
      drop($typed<["a", "b", ...number[], "c", "d"]>(), 5),
    ).toEqualTypeOf<[...number[], "c", "d"] | ["d"] | []>();
  });
});

test("readonly tuple", () => {
  expectTypeOf(drop($typed<readonly [1, 2, 3]>(), 2)).toEqualTypeOf<[3]>();
});

test("union of tuples", () => {
  expectTypeOf(drop($typed<[1, 2, 3] | ["a", "b"]>(), 1)).toEqualTypeOf<
    [2, 3] | ["b"]
  >();
});

test("tagged tuple", () => {
  expectTypeOf(
    drop($typed<Tagged<[number, string], "brand">>(), 1),
  ).toEqualTypeOf<[string]>();
});

test("long optional tuple", () => {
  expectTypeOf(
    drop($typed<Partial<NTuple<string, 100>>>(), 50).length,
  ).toEqualTypeOf<IntRangeInclusive<0, 50>>();
});

test("long fixed-suffix array", () => {
  expectTypeOf(
    drop($typed<[...number[], ...NTuple<string, 100>]>(), 100),
  ).toEqualTypeOf<
    [...number[], ...NTuple<string, 100>] | Prefixes<NTuple<string, 99>>
  >();
});

describe("count", () => {
  test("zero", () => {
    expectTypeOf(drop($typed<readonly [1, 2]>(), 0)).toEqualTypeOf<[1, 2]>();
  });

  test("beyond the tuple's length", () => {
    expectTypeOf(drop($typed<[1, 2]>(), 5)).toEqualTypeOf<[]>();
  });

  test("negative", () => {
    expectTypeOf(drop($typed<readonly [1, 2]>(), -1)).toEqualTypeOf<[1, 2]>();
  });

  test("negative, with optional items", () => {
    expectTypeOf(drop($typed<[number?, string?]>(), -1)).toEqualTypeOf<
      [number?, string?]
    >();
  });

  test("negative and not an integer", () => {
    expectTypeOf(drop($typed<readonly [1, 2]>(), -1.5)).toEqualTypeOf<[1, 2]>();
  });

  test("not a literal", () => {
    expectTypeOf(drop($typed<[1, 2]>(), $typed<number>())).toEqualTypeOf<
      [1, 2] | [2] | []
    >();
  });

  test("branded", () => {
    expectTypeOf(
      drop($typed<[1, 2]>(), $typed<Tagged<number, "brand">>()),
    ).toEqualTypeOf<[1, 2] | [2] | []>();
  });

  test("union", () => {
    expectTypeOf(drop($typed<[1, 2, 3]>(), $typed<1 | 2>())).toEqualTypeOf<
      [2, 3] | [3]
    >();
  });
});

describe("known issues!", () => {
  test("a non-integer count isn't truncated", () => {
    // The runtime truncates the count, like `slice` does, but only an integer
    // literal count is computed exactly; any other count gets the output of a
    // non-literal one.
    const result = drop($typed<[1, 2]>(), 1.5);

    expectTypeOf(result).not.toEqualTypeOf<[2]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1, 2] | [2] | []>();
  });

  test("a branded literal count isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal count.
    const result = drop($typed<[1, 2]>(), $typed<Tagged<1, "brand">>());

    expectTypeOf(result).not.toEqualTypeOf<[2]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<[1, 2] | [2] | []>();
  });
});
