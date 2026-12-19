import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { firstBy } from "./firstBy";
import { identity } from "./identity";
import type { NonEmptyArray } from "./internal/types/NonEmptyArray";
import { map } from "./map";
import { prop } from "./prop";

test("can return undefined on arrays", () => {
  const data: readonly number[] = [1, 2, 3];
  const result = firstBy(data, identity());

  expectTypeOf(result).toBeNullable();
});

test("can't return undefined on non-empty array", () => {
  const data: NonEmptyArray<number> = [1, 2, 3];
  const result = firstBy(data, identity());

  expectTypeOf(result).not.toBeNullable();
});

test("only returns null on the empty array", () => {
  const data = [] as const;
  const result = firstBy(data, identity());

  expectTypeOf(result).toBeUndefined();
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(firstBy([1, 2], identity())).toEqualTypeOf<number>();
});

test("callback items of a tuple with optional items", () => {
  firstBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});

test("tuple with optional items", () => {
  expectTypeOf(firstBy($typed<[1?, 2?]>(), identity())).toEqualTypeOf<
    1 | 2 | undefined
  >();
});

describe("known issues!", () => {
  test("callback items are unknown when the data is a data-first `map` call", () => {
    // `map`'s data-last overload infers `T` from the call it's in, so it can't
    // use `DeferredFunction`, and TypeScript defers `map(...)` while it types
    // the callback against `firstBy`'s data-last overload.
    firstBy(map($typed<{ a: number }[]>(), prop("a")), (item) => {
      expectTypeOf(item).not.toEqualTypeOf<number>();

      // Actual
      expectTypeOf(item).toEqualTypeOf<unknown>();

      return 0;
    });
  });
});
