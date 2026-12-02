import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { SplitArray } from "./SplitArray";

declare function splitArray<T extends readonly unknown[]>(
  data: T,
): SplitArray<T>;

test("empty tuple", () => {
  expectTypeOf(splitArray($typed<[]>())).toEqualTypeOf<[[], []]>();
});

test("fixed tuple", () => {
  expectTypeOf(splitArray($typed<[1, 2]>())).toEqualTypeOf<
    [[] | [1] | [1, 2], [1, 2] | [2] | []]
  >();
});

test("array", () => {
  expectTypeOf(splitArray($typed<number[]>())).toEqualTypeOf<
    [number[], number[]]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(
    splitArray($typed<[string, ...number[], boolean]>()),
  ).toEqualTypeOf<
    [
      [] | [string, ...number[]] | [string, ...number[], boolean],
      [string, ...number[], boolean] | [...number[], boolean] | [],
    ]
  >();
});

test("readonly tuple", () => {
  expectTypeOf(splitArray($typed<readonly [1, 2]>())).toEqualTypeOf<
    [[] | [1] | [1, 2], [1, 2] | [2] | []]
  >();
});

test("union of tuples", () => {
  expectTypeOf(splitArray($typed<[1] | ["a"]>())).toEqualTypeOf<
    [[] | [1], [1] | []] | [[] | ["a"], ["a"] | []]
  >();
});
