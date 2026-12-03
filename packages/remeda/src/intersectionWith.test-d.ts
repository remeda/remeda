import { describe, expectTypeOf, test } from "vitest";
import { intersectionWith } from "./intersectionWith";
import { isStrictEqual } from "./isStrictEqual";
import { pipe } from "./pipe";

describe("union of arrays", () => {
  describe("data-first", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        intersectionWith([] as number[] | string[], [1], isStrictEqual),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("the comparator gets the items to compare against from every array", () => {
      intersectionWith([] as number[], [] as number[] | string[], (a, b) => {
        expectTypeOf(b).toEqualTypeOf<number | string>();

        return a === b;
      });
    });
  });

  describe("data-last", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        pipe([] as number[] | string[], intersectionWith([1], isStrictEqual)),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("the comparator gets the items to compare against from every array", () => {
      pipe(
        [] as number[],
        intersectionWith([] as number[] | string[], (a, b) => {
          expectTypeOf(b).toEqualTypeOf<number | string>();

          return a === b;
        }),
      );
    });
  });
});
