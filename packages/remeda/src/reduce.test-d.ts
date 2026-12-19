import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { reduce } from "./reduce";

describe("union of arrays", () => {
  test("data-first", () => {
    reduce(
      [] as number[] | string[],
      (accumulator, item) => {
        expectTypeOf(item).toEqualTypeOf<number | string>();

        return accumulator;
      },
      0,
    );
  });

  test("data-last", () => {
    pipe(
      [] as number[] | string[],
      reduce((accumulator, item) => {
        expectTypeOf(item).toEqualTypeOf<number | string>();

        return accumulator;
      }, 0),
    );
  });
});

test("inline array of differently-shaped objects", () => {
  reduce(
    [{ a: 1 }, { a: 2, b: "x" }],
    (accumulator, { a, b }) => {
      expectTypeOf(b).toEqualTypeOf<string | undefined>();

      return accumulator + a;
    },
    0,
  );
});

test("callback items of a tuple with optional items", () => {
  reduce(
    $typed<[1?, 2?]>(),
    (accumulator, item) => {
      expectTypeOf(item).toEqualTypeOf<1 | 2>();

      return accumulator;
    },
    0,
  );
});
