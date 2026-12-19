import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { meanBy } from "./meanBy";
import { pipe } from "./pipe";

describe("union of arrays", () => {
  test("data-first", () => {
    meanBy([] as number[] | string[], (value) => {
      expectTypeOf(value).toEqualTypeOf<number | string>();

      return 0;
    });
  });

  test("data-last", () => {
    pipe(
      [] as number[] | string[],
      meanBy((value) => {
        expectTypeOf(value).toEqualTypeOf<number | string>();

        return 0;
      }),
    );
  });
});

test("inline array of differently-shaped objects", () => {
  meanBy([{ a: 1 }, { a: 2, b: "x" }], ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return a;
  });
});

test("callback items of a tuple with optional items", () => {
  meanBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});
