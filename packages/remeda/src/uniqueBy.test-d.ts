import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { uniqueBy } from "./uniqueBy";

describe("callback data param", () => {
  test("complete in data-first", () => {
    uniqueBy([1, 2, 3] as const, (_item, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<readonly [1, 2, 3]>();

      return 0;
    });
  });

  test("mutable array in data-first", () => {
    uniqueBy([1, 2, 3] as number[], (_item, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<number[]>();

      return 0;
    });
  });

  test("lazily reconstructed in data-last", () => {
    pipe(
      [1, 2, 3] as const,
      uniqueBy((_item, _index, data) => {
        expectTypeOf(data).toEqualTypeOf<readonly [1, 2?, 3?]>();

        return 0;
      }),
    );
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(uniqueBy([1, 2], (item) => item)).toEqualTypeOf<
    [number, ...number[]]
  >();
});

test("callback items of a tuple with optional items", () => {
  uniqueBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});
