import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { flat } from "./flat";
import type { NonEmptyArray } from "./internal/types/NonEmptyArray";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";

test("works on empty arrays", () => {
  const result = flat([], 1);

  expectTypeOf(result).toEqualTypeOf<[]>();
});

test("works on already-flat arrays", () => {
  const result = flat([] as string[], 1);

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("works on a single level of nesting", () => {
  const result = flat([] as string[][], 1);

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("stops after the first level of nesting (depth === 1)", () => {
  const threeDeepResult = flat([] as string[][][], 1);

  expectTypeOf(threeDeepResult).toEqualTypeOf<string[][]>();

  const fourDeepResult = flat([] as string[][][][], 1);

  expectTypeOf(fourDeepResult).toEqualTypeOf<string[][][]>();
});

test("works with mixed types", () => {
  const result = flat([] as (number[] | string[])[], 1);

  expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
});

test("works with mixed levels of nesting", () => {
  const result = flat([] as (number[] | string)[], 1);

  expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
});

test("works when depth is deeper than the array", () => {
  const result = flat([] as string[], 10);

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("works when depth is really really really really big", () => {
  const result = flat([] as string[], 9_999_999);

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("keeps the typing of trivial tuples", () => {
  const result = flat([1, 2] as const, 1);

  expectTypeOf(result).toEqualTypeOf<[1, 2]>();
});

test("works on simple tuples", () => {
  const result = flat(
    [
      [1, 2],
      [3, 4],
    ] as const,
    1,
  );

  expectTypeOf(result).toEqualTypeOf<[1, 2, 3, 4]>();
});

test("works on tuples with different levels of nesting", () => {
  const result = flat([1, [2, 3], [4, [5, 6]]] as const, 1);

  expectTypeOf(result).toEqualTypeOf<[1, 2, 3, 4, readonly [5, 6]]>();
});

test("works on tuples with depth>1", () => {
  const result = flat([1, [2, 3], [4, [5, 6]]] as const, 2);

  expectTypeOf(result).toEqualTypeOf<[1, 2, 3, 4, 5, 6]>();
});

test("works with tuples with a lot of nesting", () => {
  const result = flat([[[[1]], [[[[2]]]]], [[[[3, 4], 5]]]] as const, 10);

  expectTypeOf(result).toEqualTypeOf<[1, 2, 3, 4, 5]>();
});

test("works with a mix of simple arrays and tuples", () => {
  const result = flat([[]] as [string[]], 1);

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("works with multiple types nested in a tuple", () => {
  const result = flat([[], []] as [string[], number[]], 1);

  expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
});

test("works with a tuple with mixed array and non array items", () => {
  const result = flat([1, []] as [number, string[]], 1);

  expectTypeOf(result).toEqualTypeOf<[number, ...string[]]>();
});

test("works with a tuple with mixed array and non array items, deeply", () => {
  const result = flat([[1], []] as [[number], string[][]], 2);

  expectTypeOf(result).toEqualTypeOf<[number, ...string[]]>();
});

test("works on non-empty arrays", () => {
  const result = flat([[1]] as NonEmptyArray<NonEmptyArray<number>>, 1);

  expectTypeOf(result).toEqualTypeOf<NonEmptyArray<number>>();
});

test("works on tuples inside arrays", () => {
  const result = flat([] as [string[], number[]][], 2);

  expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
});

test("works on arrays inside tuples", () => {
  const result = flat([1, [], 4] as [1, [2, 3][], 4], 2);

  expectTypeOf(result).toEqualTypeOf<[1, ...(2 | 3)[], 4]>();
});

test("works with depths beyond 20", () => {
  // The built-in type for `Array.prototype.flat` only goes up to 20.

  const result = flat(
    [[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[1]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]] as const,
    99,
  );

  expectTypeOf(result).toEqualTypeOf<[1]>();
});

test("doesn't accept non-literal depths", () => {
  // @ts-expect-error [ts2345] - non-literal numbers can't be used as depth.
  flat([], 1 as number);
});

test("doesn't accept built-in 'infinite' numbers", () => {
  // They are all typed as `number` by typescript's libs.

  // @ts-expect-error [ts2345] - Infinity is typed as a non-literal number. - https://github.com/microsoft/TypeScript/blob/main/src/lib/es5.d.ts#L9
  flat([], Infinity);

  // @ts-expect-error [ts2345] - Max number is typed as a non-literal number. - https://github.com/microsoft/TypeScript/blob/main/src/lib/es5.d.ts#L576
  flat([], Number.MAX_VALUE);

  // @ts-expect-error [ts2345] - Infinity is typed as a non-literal number. - https://github.com/microsoft/TypeScript/blob/main/src/lib/es5.d.ts#L597
  flat([], Infinity);
});

test("doesn't accept non-integer depths", () => {
  // @ts-expect-error [ts2345] -- Intentional, this is what we're testing.
  flat([[1]], 0.5);
});

test("doesn't accept non-integer depths in pipe", () => {
  pipe(
    [[1]],
    // @ts-expect-error [ts2345] -- Intentional, this is what we're testing.
    flat(
      // @ts-expect-error [ts2769] -- Intentional, this is what we're testing.
      0.5,
    ),
  );
});

test("inner tuples with optional items", () => {
  expectTypeOf(flat($typed<[[1?, 2?], ["a"?, "b"?]]>())).toEqualTypeOf<
    ["a"?, "b"?] | [1, "a"?, "b"?] | [1, 2, "a"?, "b"?]
  >();
});

test("tuple with optional items", () => {
  expectTypeOf(flat($typed<[[1]?, [2]?]>())).toEqualTypeOf<[] | [1] | [1, 2]>();
});

test("as the data of a function with a callback", () => {
  sortBy(flat($typed<{ a: number }[][]>()), (item) => {
    expectTypeOf(item).toEqualTypeOf<{ a: number }>();

    return item.a;
  });
});
