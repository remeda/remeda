import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { mean } from "./mean";
import { pipe } from "./pipe";

test("empty arrays", () => {
  const result = mean([] as const);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

describe("dataFirst", () => {
  test("arbitrary arrays", () => {
    const result = mean([] as number[]);

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });

  test("arbitrary readonly arrays", () => {
    const result = mean([] as readonly number[]);

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });

  test("arbitrary non-empty arrays", () => {
    const result = mean([1, 2] as [number, ...number[]]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("consts", () => {
    const result = mean([1, 2, 3] as const);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("fixed-size tuples", () => {
    const result = mean([1, 2] as [number, number]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });
});

describe("dataLast", () => {
  test("numbers", () => {
    const result = pipe([1, 2, 3] as const, mean());

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("arbitrary number arrays", () => {
    const result = pipe([] as number[], mean());

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });

  test("arbitrary readonly number arrays", () => {
    const result = pipe([] as readonly number[], mean());

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(mean([1, 2])).toEqualTypeOf<number>();
});

test("tuple with optional items", () => {
  expectTypeOf(mean($typed<[1?, 2?]>())).toEqualTypeOf<number | undefined>();
});
