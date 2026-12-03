import { describe, expectTypeOf, test } from "vitest";
import { intersection } from "./intersection";
import { pipe } from "./pipe";

test("narrows the result type", () => {
  const result = intersection([1, 2, 3, "a", "b"], ["a", "b", true, false]);

  expectTypeOf(result).toEqualTypeOf<string[]>();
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
