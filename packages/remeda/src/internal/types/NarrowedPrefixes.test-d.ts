import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { NTuple } from "./NTuple";
import type { NarrowedPrefixes } from "./NarrowedPrefixes";

declare function narrowedPrefixes<T extends readonly unknown[], Condition>(
  data: T,
  condition: Condition,
): NarrowedPrefixes<T, Condition>;

test("empty tuple", () => {
  expectTypeOf(narrowedPrefixes($typed<[]>(), $typed<number>())).toEqualTypeOf<
    []
  >();
});

describe("every item matches", () => {
  test("fixed tuple", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[1, 2]>(), $typed<number>()),
    ).toEqualTypeOf<[1, 2]>();
  });

  test("fixed-elements array", () => {
    const result = narrowedPrefixes(
      $typed<[1, ...number[], 2]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<[1, ...number[], 2]>();
    expectTypeOf<[1, ...number[], 2]>().toExtend<typeof result>();
  });

  test("readonly tuple", () => {
    expectTypeOf(
      narrowedPrefixes($typed<readonly [1, 2]>(), $typed<number>()),
    ).toEqualTypeOf<[1, 2]>();
  });
});

describe("no item matches", () => {
  test("fixed tuple", () => {
    expectTypeOf(
      narrowedPrefixes($typed<["a", "b"]>(), $typed<number>()),
    ).toEqualTypeOf<[]>();
  });

  test("array", () => {
    expectTypeOf(
      narrowedPrefixes($typed<string[]>(), $typed<number>()),
    ).toEqualTypeOf<[]>();
  });
});

describe("some items match", () => {
  test("fixed tuple", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[1, "a", 2]>(), $typed<number>()),
    ).toEqualTypeOf<[1]>();
  });

  test("fixed tuple with narrowed items", () => {
    expectTypeOf(
      narrowedPrefixes(
        $typed<[number, number | string, string]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number, number?]>();
  });

  test("fixed tuple starting with a narrowed item", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[number | string, number]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [number, number]>();
  });

  test("fixed tuple of narrowed items", () => {
    expectTypeOf(
      narrowedPrefixes(
        $typed<[number | string, number | string]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number?, number?]>();
  });

  test("optional tuple", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[number?, string?]>(), $typed<number>()),
    ).toEqualTypeOf<[number?]>();
  });

  test("mixed tuple", () => {
    expectTypeOf(
      narrowedPrefixes(
        $typed<[number, (number | string)?]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number, number?]>();
  });

  test("array", () => {
    const result = narrowedPrefixes(
      $typed<(number | string)[]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<number[]>();
    expectTypeOf<number[]>().toExtend<typeof result>();
  });

  test("fixed-prefix array", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[number, ...string[]]>(), $typed<number>()),
    ).toEqualTypeOf<[number]>();
  });

  test("fixed-prefix array with narrowed rest items", () => {
    const result = narrowedPrefixes(
      $typed<[number, ...(number | string)[]]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<[number, ...number[]]>();
    expectTypeOf<[number, ...number[]]>().toExtend<typeof result>();
  });

  test("fixed-prefix array with a narrowed prefix item", () => {
    const result = narrowedPrefixes(
      $typed<[number | string, ...number[]]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<number[]>();
    expectTypeOf<number[]>().toExtend<typeof result>();
  });

  test("optional-prefix array", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[number?, ...string[]]>(), $typed<number>()),
    ).toEqualTypeOf<[number?]>();
  });

  test("fixed-suffix array", () => {
    const result = narrowedPrefixes(
      $typed<[...number[], string]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<number[]>();
    expectTypeOf<number[]>().toExtend<typeof result>();
  });

  test("fixed-suffix array with matching suffix items", () => {
    const result = narrowedPrefixes(
      $typed<[...number[], number, string]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<[...number[], number]>();
    expectTypeOf<[...number[], number]>().toExtend<typeof result>();
  });

  test("fixed-suffix array with non-matching rest items", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[...string[], number]>(), $typed<number>()),
    ).toEqualTypeOf<[] | [number]>();
  });

  test("fixed-suffix array with narrowed rest items", () => {
    const result = narrowedPrefixes(
      $typed<[...(number | string)[], number]>(),
      $typed<number>(),
    );

    // `toEqualTypeOf` ignores the items after a rest element, so this checks
    // assignability both ways instead.
    expectTypeOf(result).toExtend<number[]>();
    expectTypeOf<number[]>().toExtend<typeof result>();
  });

  test("fixed-elements array", () => {
    expectTypeOf(
      narrowedPrefixes(
        $typed<[number, ...string[], number]>(),
        $typed<number>(),
      ),
    ).toEqualTypeOf<[number] | [number, number]>();
  });

  test("union of tuples", () => {
    expectTypeOf(
      narrowedPrefixes($typed<[1, "a"] | ["a", 1]>(), $typed<number>()),
    ).toEqualTypeOf<[1] | []>();
  });
});

test("long tuple", () => {
  expectTypeOf(
    narrowedPrefixes($typed<NTuple<number | string, 600>>(), $typed<number>()),
  ).toEqualTypeOf<Partial<NTuple<number, 600>>>();
});
