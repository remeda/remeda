import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { identity } from "./identity";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { times } from "./times";

test("works with 0", () => {
  const result = times(0, identity());

  expectTypeOf(result).toEqualTypeOf<[]>();
});

test("works with non-literals", () => {
  const result = times(10 as number, identity());

  expectTypeOf(result).toEqualTypeOf<number[]>();
});

test("works with branded numbers", () => {
  const result = times($typed<Tagged<number, "brand">>(), identity());

  expectTypeOf(result).toEqualTypeOf<number[]>();
});

test("works with positive integer literals", () => {
  const result = times(10, identity());

  expectTypeOf(result).toEqualTypeOf<
    [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ]
  >();
});

test("works with negative integers", () => {
  const result = times(-10, identity());

  expectTypeOf(result).toEqualTypeOf<[]>();
});

test("works with non-integer positive literals", () => {
  const result = times(10.5, identity());

  expectTypeOf(result).toEqualTypeOf<
    [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ]
  >();
});

test("works with non-integer negative literals", () => {
  const result = times(-10.5, identity());

  expectTypeOf(result).toEqualTypeOf<[]>();
});

test("works with literal unions", () => {
  const result = times(1 as 1 | 3, identity());

  expectTypeOf(result).toEqualTypeOf<[number, number, number] | [number]>();
});

test("could be 'disabled' with large literals", () => {
  const result = times(10_000, identity());

  // The result is a tuple of our max length supported for a literal, with an
  // array tail for the rest of the items...
  expectTypeOf(result).toExtend<number[]>();
  expectTypeOf(result[0]).toEqualTypeOf<number>();
  expectTypeOf(result[45]).toEqualTypeOf<number>();
  expectTypeOf(result[56]).toEqualTypeOf<number | undefined>();
});

test("as the data of a function with a callback", () => {
  sortBy(
    times(3, () => ({ a: 1 })),
    (item) => {
      expectTypeOf(item).toEqualTypeOf<{ a: number }>();

      return item.a;
    },
  );
});

test("data-last with a callback that returns a type parameter", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! the call inside the wrapper is what's under test: while the callback's result is still a type parameter the step has to stay a function of the count.
  const threeOf = <T>(fn: (index: number) => T): [T, T, T] =>
    pipe($typed<3>(), times(fn));

  expectTypeOf(threeOf(identity())).toEqualTypeOf<[number, number, number]>();
});

describe("known issues!", () => {
  test("a non-integer literal in exponent notation isn't floored", () => {
    // Tiny numbers stringify in exponent notation (`1e-7`), which the check
    // for a fractional part doesn't recognize, so they get the output of a
    // non-literal count.
    const result = times(1e-7, identity());

    expectTypeOf(result).not.toEqualTypeOf<[]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("a branded literal count isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal count.
    const result = times($typed<Tagged<3, "brand">>(), identity());

    expectTypeOf(result).not.toEqualTypeOf<[number, number, number]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<number[]>();
  });
});
