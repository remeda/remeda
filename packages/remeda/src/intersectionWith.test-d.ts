import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { intersectionWith } from "./intersectionWith";
import { isStrictEqual } from "./isStrictEqual";
import { pipe } from "./pipe";

describe("union of arrays", () => {
  describe("data-first", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        intersectionWith($typed<number[] | string[]>(), [1], isStrictEqual),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("the comparator gets the items to compare against from every array", () => {
      intersectionWith(
        $typed<number[]>(),
        $typed<number[] | string[]>(),
        (a, b) => {
          expectTypeOf(b).toEqualTypeOf<number | string>();

          return a === b;
        },
      );
    });
  });

  describe("data-last", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        pipe(
          $typed<number[] | string[]>(),
          intersectionWith([1], isStrictEqual),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("the comparator gets the items to compare against from every array", () => {
      pipe(
        $typed<number[]>(),
        intersectionWith($typed<number[] | string[]>(), (a, b) => {
          expectTypeOf(b).toEqualTypeOf<number | string>();

          return a === b;
        }),
      );
    });
  });
});

test("callback items of a tuple with optional items", () => {
  intersectionWith(
    $typed<[1?, 2?]>(),
    $typed<["a"?, "b"?]>(),
    (item, other) => {
      expectTypeOf(item).toEqualTypeOf<1 | 2>();
      expectTypeOf(other).toEqualTypeOf<"a" | "b">();

      return true;
    },
  );
});
