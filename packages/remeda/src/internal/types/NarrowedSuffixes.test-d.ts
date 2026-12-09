import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { NarrowedSuffixes } from "./NarrowedSuffixes";

declare function narrowedSuffixes<T extends readonly unknown[], Condition>(
  data: T,
  condition: Condition,
): NarrowedSuffixes<T, Condition>;

test("empty tuple", () => {
  expectTypeOf(narrowedSuffixes($typed<[]>(), $typed<number>())).toEqualTypeOf<
    []
  >();
});

describe("every item matches", () => {
  test("fixed tuple", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[1, 2]>(), $typed<number>()),
    ).toEqualTypeOf<[1, 2]>();
  });

  test("fixed-elements array", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[1, ...number[], 2]>(), $typed<number>()),
    ).toEqualTypeOf<[1, ...number[], 2]>();
  });

  test("readonly tuple", () => {
    expectTypeOf(
      narrowedSuffixes($typed<readonly [1, 2]>(), $typed<number>()),
    ).toEqualTypeOf<[1, 2]>();
  });
});

describe("no item matches", () => {
  test("fixed tuple", () => {
    expectTypeOf(
      narrowedSuffixes($typed<["a", "b"]>(), $typed<number>()),
    ).toEqualTypeOf<[]>();
  });

  test("array", () => {
    expectTypeOf(
      narrowedSuffixes($typed<string[]>(), $typed<number>()),
    ).toEqualTypeOf<[]>();
  });
});

describe("some items match", () => {
  test("fixed tuple", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[1, "a", 2]>(), $typed<number>()),
    ).toEqualTypeOf<[2]>();
  });

  test("fixed tuple with narrowed items", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[string, number | string, number]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number] | [number, number]>();
  });

  test("fixed tuple ending with a narrowed item", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[number, number | string]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [number, number]>();
  });

  test("fixed tuple of narrowed items", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[number | string, number | string]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[] | [number] | [number, number]>();
  });

  test("optional tuple", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[string?, number?]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [number]>();
  });

  test("mixed tuple", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[number, string?]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [number]>();
  });

  test("array", () => {
    expectTypeOf(
      narrowedSuffixes($typed<(number | string)[]>(), $typed<number>()),
    ).toEqualTypeOf<number[]>();
  });

  test("fixed-prefix array", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[number, ...string[]]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [number]>();
  });

  test("fixed-prefix array with matching rest items", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[string, ...number[]]>(), $typed<number>()),
    ).toEqualTypeOf<number[]>();
  });

  test("fixed-prefix array with a narrowed prefix item", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[number | string, ...number[]]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<number[]>();
  });

  test("fixed-prefix array with matching prefix items", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[string, number, ...number[]]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number, ...number[]]>();
  });

  test("optional-prefix array", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[string?, ...number[]]>(), $typed<number>()),
    ).toEqualTypeOf<number[]>();
  });

  test("mixed-prefix array", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[number, string?, ...string[]]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[] | [number]>();
  });

  test("fixed-suffix array", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[...string[], number]>(), $typed<number>()),
    ).toEqualTypeOf<[number]>();
  });

  test("fixed-suffix array with a non-matching suffix item", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[...number[], string]>(), $typed<number>()),
    ).toEqualTypeOf<[]>();
  });

  test("fixed-suffix array with a narrowed suffix item", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[...number[], number | string]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<number[]>();
  });

  test("fixed-suffix array with a suffix item narrowed unlike the rest items", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[...(number | string)[], 1 | string]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[] | [...number[], 1]>();
  });

  test("fixed-elements array", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[number, ...string[], number]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number] | [number, number]>();
  });

  test("fixed-elements array with narrowed rest items", () => {
    expectTypeOf(
      narrowedSuffixes(
        $typed<[number, ...(number | string)[], number]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[...number[], number]>();
  });

  test("fixed-elements array with suffix items narrowed like the rest items", () => {
    const result = narrowedSuffixes(
      $typed<[number | string, ...(1 | string)[], 1 | string, 1]>(),
      $typed<number>(),
    );

    expectTypeOf(result).toEqualTypeOf<[...1[], 1] | [number, ...1[], 1, 1]>();

    // `toEqualTypeOf` treats tuples that only differ in the items after their
    // rest element as equal, so it also accepts `[number, ...1[], 1]`.
    expectTypeOf(result).toExtend<[...1[], 1] | [number, ...1[], 1, 1]>();
  });

  test("union of tuples", () => {
    expectTypeOf(
      narrowedSuffixes($typed<[1, "a"] | ["a", 1]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [1]>();
  });
});

test("long tuple", () => {
  expectTypeOf(
    narrowedSuffixes($typed<NTuple<number | string, 50>>(), $typed<number>())
      .length,
  ).toEqualTypeOf<IntRangeInclusive<0, 50>>();
});

test("very long tuple", () => {
  expectTypeOf(
    narrowedSuffixes($typed<NTuple<number | string, 600>>(), $typed<number>())
      .length,
  ).toEqualTypeOf<IntRangeInclusive<0, 600>>();
});
