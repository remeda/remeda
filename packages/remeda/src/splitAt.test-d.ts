/* eslint-disable unicorn/consistent-function-scoping --
 * Our "generics" tests can only be constructed via generic function wrappers,
 * and each wrapper is a fixture of the one test that uses it.
 */

import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { splitAt } from "./splitAt";

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(splitAt([] as number[] | string[], 1)).toEqualTypeOf<
      [number[], number[]] | [string[], string[]]
    >();
  });

  test("data-last", () => {
    expectTypeOf(pipe([] as number[] | string[], splitAt(1))).toEqualTypeOf<
      [number[], number[]] | [string[], string[]]
    >();
  });
});

test("inline array of differently-shaped objects", () => {
  expectTypeOf(splitAt([{ a: 1 }, { a: 2, b: "x" }], 1)).toEqualTypeOf<
    [[{ a: number }], [{ a: number; b: string }]]
  >();
});

describe("index", () => {
  test("literal", () => {
    expectTypeOf(splitAt([1, 2, 3] as const, 1)).toEqualTypeOf<[[1], [2, 3]]>();
  });

  test("negative", () => {
    expectTypeOf(splitAt([1, 2, 3] as const, -1)).toEqualTypeOf<
      [[1, 2], [3]]
    >();
  });

  test("beyond the tuple's length", () => {
    expectTypeOf(splitAt([1, 2] as const, 5)).toEqualTypeOf<[[1, 2], []]>();
  });

  test("negative beyond the tuple's length", () => {
    expectTypeOf(splitAt([1, 2] as const, -5)).toEqualTypeOf<[[], [1, 2]]>();
  });

  test("not a literal", () => {
    expectTypeOf(splitAt([1, 2] as const, 1 as number)).toEqualTypeOf<
      [[], [1, 2]] | [[1], [2]] | [[1, 2], []]
    >();
  });

  test("data-last", () => {
    expectTypeOf(pipe([1, 2, 3] as const, splitAt(1))).toEqualTypeOf<
      [[1], [2, 3]]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(splitAt([1, "a", true], 1)).toEqualTypeOf<
    [[number], [string, boolean]]
  >();
});

describe("optional tuple", () => {
  test("index", () => {
    expectTypeOf(splitAt($typed<[1?, 2?]>(), 1)).toEqualTypeOf<
      [[], []] | [[1], [2?]]
    >();
  });

  test("negative index", () => {
    expectTypeOf(splitAt($typed<[1?, 2?]>(), -1)).toEqualTypeOf<
      [[], []] | [[], [1]] | [[1], [2]]
    >();
  });
});

test("fixed-prefix array", () => {
  expectTypeOf(splitAt($typed<[string, ...number[]]>(), 1)).toEqualTypeOf<
    [[string], number[]]
  >();
});

test("fixed-suffix array with a negative index", () => {
  expectTypeOf(splitAt($typed<[...number[], string]>(), -1)).toEqualTypeOf<
    [number[], [string]]
  >();
});

describe("compiles inside a generic wrapper", () => {
  // While the item is still a type parameter the result has to resolve to
  // arrays of it. The call inside each wrapper is what's under test.

  test("index", () => {
    const splitFirst = <T>(data: readonly T[]): [T[], T[]] => splitAt(data, 1);

    expectTypeOf(splitFirst([1, 2, 3])).toEqualTypeOf<[number[], number[]]>();
  });

  test("negative index on a non-empty array", () => {
    const splitLast = <T>(data: readonly [T, ...T[]]): [T[], T[]] =>
      splitAt(data, -1);

    expectTypeOf(splitLast([1, 2, 3])).toEqualTypeOf<[number[], number[]]>();
  });
});

describe("known issues!", () => {
  describe("an index reaching the rest items results in impossible splits", () => {
    // The output isn't narrowed to the splits that can happen, as the narrower
    // type's type-checking cost grows with the index.

    test("index", () => {
      const result = splitAt($typed<[string, ...number[]]>(), 2);

      expectTypeOf(result).not.toEqualTypeOf<
        [[string], []] | [[string, number], number[]]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[[string, ...number[]], number[]]>();
    });

    test("negative index", () => {
      const result = splitAt($typed<[string, ...number[]]>(), -1);

      expectTypeOf(result).not.toEqualTypeOf<
        [[], [string]] | [[string, ...number[]], [number]]
      >();

      // Actual
      expectTypeOf(result).toEqualTypeOf<
        [[], [string, ...number[]]] | [[string, ...number[]], number[]]
      >();
    });
  });
});
