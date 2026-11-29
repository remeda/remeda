import { describe, expectTypeOf, test } from "vitest";
import { pipe } from "./pipe";
import { splitAt } from "./splitAt";

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(splitAt([] as number[] | string[], 1)).toEqualTypeOf<
      [(number | string)[], (number | string)[]]
    >();
  });

  test("data-last", () => {
    expectTypeOf(pipe([] as number[] | string[], splitAt(1))).toEqualTypeOf<
      [(number | string)[], (number | string)[]]
    >();
  });
});

test("inline array of differently-shaped objects", () => {
  const [head, tail] = splitAt([{ a: 1 }, { a: 2, b: "x" }], 1);

  expectTypeOf(head).items.toEqualTypeOf<
    { a: number; b?: never } | { a: number; b: string }
  >();
  expectTypeOf(tail).items.toEqualTypeOf<
    { a: number; b?: never } | { a: number; b: string }
  >();
});
