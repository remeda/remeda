import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { swapIndices } from "./swapIndices";

test("array literals are inferred as tuples", () => {
  expectTypeOf(swapIndices([1, "a"], 0, 1)).toEqualTypeOf<[string, number]>();
});

test("branded index", () => {
  expectTypeOf(
    swapIndices([1, "a"], $typed<Tagged<number, "brand">>(), 1),
  ).toEqualTypeOf<(number | string)[]>();
});

test("tuple with optional items", () => {
  expectTypeOf(swapIndices($typed<[1?, 2?]>(), 0, 1)).toEqualTypeOf<
    (1 | 2)[]
  >();
});

test("as the data of a function with a callback", () => {
  sortBy(swapIndices([] as { a: number }[], 0, 1), (item) => {
    expectTypeOf(item).toEqualTypeOf<{ a: number }>();

    return item.a;
  });
});

test("data-last with a type parameter as an index", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping, @typescript-eslint/no-unnecessary-type-parameters -- Intentional! the call inside the wrapper is what's under test: while the index is still a type parameter the step has to stay a function of the data.
  function swappedWithFirst<T, K extends number>(
    data: readonly T[],
    index: K,
  ): readonly T[] {
    return pipe(data, swapIndices(index, 0));
  }

  expectTypeOf(swappedWithFirst([1, 2, 3], 2)).toEqualTypeOf<
    readonly number[]
  >();
});

describe("known issues!", () => {
  test("a non-integer index isn't truncated", () => {
    // The runtime truncates the index, like `Array.prototype.at` does, but only
    // an integer literal index is computed exactly; any other index gets the
    // output of a non-literal one.
    const result = swapIndices([1, "a"], 0.5, 1);

    expectTypeOf(result).not.toEqualTypeOf<[string, number]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("a branded literal index isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal index.
    const result = swapIndices([1, "a"], $typed<Tagged<0, "brand">>(), 1);

    expectTypeOf(result).not.toEqualTypeOf<[string, number]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });
});
