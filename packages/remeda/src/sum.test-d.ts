import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { sum } from "./sum";

test("empty arrays", () => {
  const result = sum([] as const);

  expectTypeOf(result).toEqualTypeOf<0>();
});

describe("numbers", () => {
  test("arbitrary arrays", () => {
    const result = sum([] as number[]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("arbitrary readonly arrays", () => {
    const result = sum([] as readonly number[]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("arbitrary non-empty arrays", () => {
    const result = sum([1, 2] as [number, ...number[]]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("consts", () => {
    const result = sum([1, 2, 3] as const);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("fixed-size tuples", () => {
    const result = sum([1, 2] as [number, number]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });
});

describe("bigints", () => {
  test("arbitrary arrays", () => {
    const result = sum([] as bigint[]);

    expectTypeOf(result).toEqualTypeOf<bigint | 0>();
  });

  test("arbitrary readonly arrays", () => {
    const result = sum([] as readonly bigint[]);

    expectTypeOf(result).toEqualTypeOf<bigint | 0>();
  });

  test("arbitrary non-empty arrays", () => {
    const result = sum([1n, 2n] as [bigint, ...bigint[]]);

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });

  test("consts", () => {
    const result = sum([1n, 2n, 3n] as const);

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });

  test("fixed-size tuples", () => {
    const result = sum([1n, 2n] as [bigint, bigint]);

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });
});

describe("dataLast", () => {
  test("numbers", () => {
    const result = pipe([1, 2, 3] as const, sum());

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("bigints", () => {
    const result = pipe([1n, 2n, 3n] as const, sum());

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });
});

test("doesn't allow mixed arrays", () => {
  // @ts-expect-error [ts2345] - Can't sum bigints and numbers...
  sum([1, 2n]);
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(sum([1n, 2n])).toEqualTypeOf<bigint>();
});

test("tuple with optional items", () => {
  expectTypeOf(sum($typed<[1?, 2?]>())).toEqualTypeOf<number>();
});

test("inside a generic wrapper", () => {
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `sum` matters here, not how the wrapper is written.
  const total = <T extends readonly number[]>(data: T) => sum(data);

  expectTypeOf(total([1, 2])).toEqualTypeOf<number>();
});

describe("known issues!", () => {
  test("returns 0 (`number`) instead of 0n (`bigint`) for empty `bigint` arrays", () => {
    const result = sum([] as bigint[]);

    expectTypeOf(result).toEqualTypeOf<bigint | 0>();
  });
});
