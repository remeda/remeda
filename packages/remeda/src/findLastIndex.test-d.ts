import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { findLastIndex } from "./findLastIndex";
import { pipe } from "./pipe";

describe("union of arrays", () => {
  test("data-first", () => {
    findLastIndex([] as number[] | string[], (value) => {
      expectTypeOf(value).toEqualTypeOf<number | string>();

      return true;
    });
  });

  test("data-last", () => {
    pipe(
      [] as number[] | string[],
      findLastIndex((value) => {
        expectTypeOf(value).toEqualTypeOf<number | string>();

        return true;
      }),
    );
  });
});

test("inline array of differently-shaped objects", () => {
  findLastIndex([{ a: 1 }, { a: 2, b: "x" }], ({ b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return true;
  });
});

test("callback items of a tuple with optional items", () => {
  findLastIndex($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});
