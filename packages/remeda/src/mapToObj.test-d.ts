import { describe, expectTypeOf, test } from "vitest";
import { mapToObj } from "./mapToObj";
import { pipe } from "./pipe";

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(
      mapToObj([] as number[] | string[], (value) => [value, value]),
    ).toEqualTypeOf<Record<number | string, number | string>>();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe(
        [] as number[] | string[],
        mapToObj((value) => [value, value]),
      ),
    ).toEqualTypeOf<Record<number | string, number | string>>();
  });
});

test("inline array of differently-shaped objects", () => {
  mapToObj([{ a: 1 }, { a: 2, b: "x" }], ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return [a, b];
  });
});
