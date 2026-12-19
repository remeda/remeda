import { describe, expectTypeOf, test } from "vitest";
import { length } from "./length";
import { pipe } from "./pipe";

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(length([] as number[] | string[])).toEqualTypeOf<number>();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as number[] | string[], length()),
    ).toEqualTypeOf<number>();
  });
});
