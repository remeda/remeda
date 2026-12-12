import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { product } from "./product";

test("empty arrays", () => {
  const result = product([] as const);

  expectTypeOf(result).toEqualTypeOf<1>();
});

describe("numbers", () => {
  test("arbitrary arrays", () => {
    const result = product([] as number[]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("arbitrary readonly arrays", () => {
    const result = product([] as readonly number[]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("arbitrary non-empty arrays", () => {
    const result = product([1, 2] as [number, ...number[]]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("consts", () => {
    const result = product([1, 2, 3] as const);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("fixed-size tuples", () => {
    const result = product([1, 2] as [number, number]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });
});

describe("bigints", () => {
  test("arbitrary arrays", () => {
    const result = product([] as bigint[]);

    expectTypeOf(result).toEqualTypeOf<bigint | 1>();
  });

  test("arbitrary readonly arrays", () => {
    const result = product([] as readonly bigint[]);

    expectTypeOf(result).toEqualTypeOf<bigint | 1>();
  });

  test("arbitrary non-empty arrays", () => {
    const result = product([1n, 2n] as [bigint, ...bigint[]]);

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });

  test("consts", () => {
    const result = product([1n, 2n, 3n] as const);

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });

  test("fixed-size tuples", () => {
    const result = product([1n, 2n] as [bigint, bigint]);

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });
});

describe("dataLast", () => {
  test("numbers", () => {
    const result = pipe([1, 2, 3] as const, product());

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("bigints", () => {
    const result = pipe([1n, 2n, 3n] as const, product());

    expectTypeOf(result).toEqualTypeOf<bigint>();
  });
});

test("doesn't allow mixed arrays", () => {
  // @ts-expect-error [ts2345] - Can't product bigints and numbers...
  product([1, 2n]);
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(product([1n, 2n])).toEqualTypeOf<bigint>();
});

test("tuple with optional items", () => {
  expectTypeOf(product($typed<[1?, 2?]>())).toEqualTypeOf<number>();
});

test("inside a generic wrapper", () => {
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `product` matters here, not how the wrapper is written.
  const multiply = <T extends readonly number[]>(data: T) => product(data);

  expectTypeOf(multiply([1, 2])).toEqualTypeOf<number>();
});

describe("known issues!", () => {
  test("returns 1 (`number`) instead of 1n (`bigint`) for empty `bigint` arrays", () => {
    const result = product([] as bigint[]);

    expectTypeOf(result).toEqualTypeOf<bigint | 1>();
  });
});
