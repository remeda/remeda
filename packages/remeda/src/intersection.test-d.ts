import { describe, expectTypeOf, test } from "vitest";
import { intersection } from "./intersection";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { $typed } from "../test/$typed";

test("narrows the result type", () => {
  expectTypeOf(
    intersection([1, 2, 3, "a", "b"], ["a", "b", true, false]),
  ).toEqualTypeOf<string[]>();
});

test("as the data of a function with a callback", () => {
  sortBy(
    intersection($typed<{ a: number }[]>(), $typed<{ a: number }[]>()),
    (item) => {
      expectTypeOf(item).toEqualTypeOf<{ a: number }>();

      return item.a;
    },
  );
});

test("data-last with a type parameter as `other`", () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- Intentional! while `other` is still a type parameter the step has to stay a function of the data.
  const withOther = <T extends readonly unknown[]>(
    data: readonly number[],
    other: T,
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! the call inside the wrapper is what's under test.
  ): readonly number[] => pipe(data, intersection(other));

  expectTypeOf(withOther([1], [1, "a"])).toEqualTypeOf<readonly number[]>();
});

describe("union of arrays", () => {
  describe("data-first", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        intersection(
          $typed<number[] | string[]>(),
          $typed<(number | string)[]>(),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("items to compare against come from every array", () => {
      expectTypeOf(
        intersection(
          $typed<(number | string)[]>(),
          $typed<number[] | string[]>(),
        ),
      ).toEqualTypeOf<(number | string)[]>();
    });

    test("both arrays are unions", () => {
      expectTypeOf(
        intersection(
          $typed<number[] | string[]>(),
          $typed<number[] | string[]>(),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });
  });

  describe("data-last", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        pipe(
          $typed<number[] | string[]>(),
          intersection($typed<(number | string)[]>()),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("items to compare against come from every array", () => {
      expectTypeOf(
        pipe(
          $typed<(number | string)[]>(),
          intersection($typed<number[] | string[]>()),
        ),
      ).toEqualTypeOf<(number | string)[]>();
    });

    test("both arrays are unions", () => {
      expectTypeOf(
        pipe(
          $typed<number[] | string[]>(),
          intersection($typed<number[] | string[]>()),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });
  });
});
