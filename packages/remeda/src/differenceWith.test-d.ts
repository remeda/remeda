import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { differenceWith } from "./differenceWith";
import { pipe } from "./pipe";
import { isStrictEqual } from "./isStrictEqual";

describe("union of arrays", () => {
  describe("data-first", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        differenceWith([] as number[] | string[], [1], isStrictEqual),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("the comparator gets the values to exclude from every array", () => {
      differenceWith([] as number[], [] as number[] | string[], (a, b) => {
        expectTypeOf(b).toEqualTypeOf<number | string>();

        return a === b;
      });
    });
  });

  describe("data-last", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        pipe([] as number[] | string[], differenceWith([1], isStrictEqual)),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("the comparator gets the values to exclude from every array", () => {
      pipe(
        [] as number[],
        differenceWith([] as number[] | string[], (a, b) => {
          expectTypeOf(b).toEqualTypeOf<number | string>();

          return a === b;
        }),
      );
    });
  });
});

test("callback items of a tuple with optional items", () => {
  differenceWith($typed<[1?, 2?]>(), $typed<["a"?, "b"?]>(), (item, other) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();
    expectTypeOf(other).toEqualTypeOf<"a" | "b">();

    return true;
  });
});
