import { describe, expectTypeOf, test } from "vitest";
import { intersection } from "./intersection";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";

test("narrows the result type", () => {
  const result = intersection([1, 2, 3, "a", "b"], ["a", "b", true, false]);

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("as the data of a function with a callback", () => {
  sortBy(intersection([] as { a: number }[], [] as { a: number }[]), (item) => {
    expectTypeOf(item).toEqualTypeOf<{ a: number }>();

    return item.a;
  });
});

test("data-last with a type parameter as `other`", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping, @typescript-eslint/no-unnecessary-type-parameters -- Intentional! the call inside the wrapper is what's under test: while `other` is still a type parameter the step has to stay a function of the data.
  function withOther<T extends readonly unknown[]>(
    data: readonly number[],
    other: T,
  ): readonly number[] {
    return pipe(data, intersection(other));
  }

  expectTypeOf(withOther([1], [1, "a"])).toEqualTypeOf<readonly number[]>();
});

describe("union of arrays", () => {
  describe("data-first", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        intersection([] as number[] | string[], [] as (number | string)[]),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("items to compare against come from every array", () => {
      expectTypeOf(
        intersection([] as (number | string)[], [] as number[] | string[]),
      ).toEqualTypeOf<(number | string)[]>();
    });

    test("both arrays are unions", () => {
      expectTypeOf(
        intersection([] as number[] | string[], [] as number[] | string[]),
      ).toEqualTypeOf<number[] | string[]>();
    });
  });

  describe("data-last", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        pipe(
          [] as number[] | string[],
          intersection([] as (number | string)[]),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("items to compare against come from every array", () => {
      expectTypeOf(
        pipe(
          [] as (number | string)[],
          intersection([] as number[] | string[]),
        ),
      ).toEqualTypeOf<(number | string)[]>();
    });

    test("both arrays are unions", () => {
      expectTypeOf(
        pipe(
          [] as number[] | string[],
          intersection([] as number[] | string[]),
        ),
      ).toEqualTypeOf<number[] | string[]>();
    });
  });
});
