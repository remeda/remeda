import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { ReorderedArray } from "./ReorderedArray";

declare function reorderedArray<T extends readonly unknown[]>(
  data: T,
): ReorderedArray<T>;

test("empty tuple", () => {
  expectTypeOf(reorderedArray($typed<[]>())).toEqualTypeOf<[]>();
});

test("readonly empty tuple", () => {
  expectTypeOf(reorderedArray($typed<readonly []>())).toEqualTypeOf<[]>();
});

test("array", () => {
  expectTypeOf(reorderedArray($typed<number[]>())).toEqualTypeOf<number[]>();
});

test("readonly array", () => {
  expectTypeOf(reorderedArray($typed<readonly number[]>())).toEqualTypeOf<
    number[]
  >();
});

test("array of never", () => {
  expectTypeOf(reorderedArray($typed<never[]>())).toEqualTypeOf<never[]>();
});

test("fixed tuple", () => {
  expectTypeOf(reorderedArray($typed<[1, "a", true]>())).toEqualTypeOf<
    [1 | "a" | true, 1 | "a" | true, 1 | "a" | true]
  >();
});

test("readonly fixed tuple", () => {
  expectTypeOf(reorderedArray($typed<readonly [1, "a"]>())).toEqualTypeOf<
    [1 | "a", 1 | "a"]
  >();
});

test("optional tuple", () => {
  expectTypeOf(reorderedArray($typed<[1?, "a"?]>())).toEqualTypeOf<
    [(1 | "a")?, (1 | "a")?]
  >();
});

test("mixed tuple", () => {
  expectTypeOf(reorderedArray($typed<[1, "a"?]>())).toEqualTypeOf<
    [1 | "a", (1 | "a")?]
  >();
});

test("fixed-prefix array", () => {
  expectTypeOf(reorderedArray($typed<[1, ...string[]]>())).toEqualTypeOf<
    [1 | string, ...(1 | string)[]]
  >();
});

test("fixed-suffix array", () => {
  expectTypeOf(reorderedArray($typed<[...string[], 1]>())).toEqualTypeOf<
    [...(string | 1)[], string | 1]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(reorderedArray($typed<[1, ...string[], true]>())).toEqualTypeOf<
    [1 | string | true, ...(1 | string | true)[], 1 | string | true]
  >();
});

test("optional-prefix array", () => {
  expectTypeOf(reorderedArray($typed<[1?, ...string[]]>())).toEqualTypeOf<
    (1 | string)[]
  >();
});

test("readonly optional-prefix array", () => {
  expectTypeOf(
    reorderedArray($typed<readonly [1?, ...string[]]>()),
  ).toEqualTypeOf<(1 | string)[]>();
});

test("mixed-prefix array", () => {
  expectTypeOf(
    reorderedArray($typed<[1, "a"?, true?, ...string[]]>()),
  ).toEqualTypeOf<[1 | string | true, ...(1 | string | true)[]]>();
});

test("rest element with undefined items", () => {
  expectTypeOf(
    reorderedArray($typed<[1 | undefined, ...string[]]>()),
  ).toEqualTypeOf<[1 | string | undefined, ...(1 | string | undefined)[]]>();
});

test("optional-prefix array with undefined items", () => {
  expectTypeOf(
    reorderedArray($typed<[(1 | undefined)?, ...string[]]>()),
  ).toEqualTypeOf<(1 | string | undefined)[]>();
});

test("union of arrays", () => {
  expectTypeOf(reorderedArray($typed<number[] | string[]>())).toEqualTypeOf<
    number[] | string[]
  >();
});

test("union of tuples", () => {
  expectTypeOf(reorderedArray($typed<[1, 2] | ["a"]>())).toEqualTypeOf<
    [1 | 2, 1 | 2] | ["a"]
  >();
});

test("union with an optional-prefix array", () => {
  expectTypeOf(
    reorderedArray($typed<[1?, ...string[]] | [true, false]>()),
  ).toEqualTypeOf<(1 | string)[] | [boolean, boolean]>();
});

test("generic items", () => {
  const reordered = <T>(
    data: readonly T[],
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
  ): T[] => reorderedArray(data);

  // While the items are still a type parameter the result has to be
  // assignable to an array of them.
  expectTypeOf(reordered([1, 2])).toEqualTypeOf<number[]>();
});

test("generic deferred array", () => {
  // Like the result of `filter` with a type predicate inside a generic
  // function: an array type that stays unresolved while `T` is generic.
  type DeferredArray<T> = [T] extends [never] ? readonly [] : readonly T[];

  const reordered = <T>(data: readonly [...DeferredArray<T>]): T[] =>
    reorderedArray(data);

  expectTypeOf(reordered($typed<number[]>())).toEqualTypeOf<number[]>();
});

describe("known issues!", () => {
  test("tagged tuple isn't an array", () => {
    // A mapped type keeps the shape of an array or a tuple, but not of its
    // intersection with the tag, so `length` and the array's methods get the
    // item type too.
    const result = reorderedArray($typed<Tagged<[1?, ...string[]], "brand">>());

    expectTypeOf(result).not.toEqualTypeOf<(1 | string)[]>();

    // Actual
    expectTypeOf(result.length).toEqualTypeOf<1 | string | undefined>();
  });
});
