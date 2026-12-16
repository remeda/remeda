import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { only } from "./only";

describe("mutable", () => {
  test("simple array", () => {
    expectTypeOf(only($typed<number[]>())).toEqualTypeOf<number | undefined>();
  });

  test("1-prefix array", () => {
    expectTypeOf(only($typed<[number, ...number[]]>())).toEqualTypeOf<
      number | undefined
    >();
  });

  test("1-prefix array of different types", () => {
    expectTypeOf(only($typed<[string, ...number[]]>())).toEqualTypeOf<
      string | undefined
    >();
  });

  test("fixed tuple", () => {
    expectTypeOf(only($typed<[number, string]>())).toEqualTypeOf<undefined>();
  });

  test("2-prefix array", () => {
    expectTypeOf(
      only($typed<[number, number, ...number[]]>()),
    ).toEqualTypeOf<undefined>();
  });

  test("empty tuple", () => {
    expectTypeOf(only($typed<[]>())).toEqualTypeOf<undefined>();
  });

  test("1-suffix array of same type", () => {
    expectTypeOf(only($typed<[...number[], number]>())).toEqualTypeOf<
      number | undefined
    >();
  });

  test("1-suffix array of different types", () => {
    expectTypeOf(only($typed<[...string[], number]>())).toEqualTypeOf<
      number | string | undefined
    >();
  });

  test("2-suffix array", () => {
    expectTypeOf(
      only($typed<[...string[], number, number]>()),
    ).toEqualTypeOf<undefined>();
  });

  test("fixed-elements array", () => {
    expectTypeOf(
      only($typed<[number, ...string[], number]>()),
    ).toEqualTypeOf<undefined>();
  });

  test("optional-prefix array", () => {
    expectTypeOf(only($typed<[string?, ...number[]]>())).toEqualTypeOf<
      string | undefined
    >();
  });

  test("optional tuple", () => {
    expectTypeOf(only($typed<[string?, number?]>())).toEqualTypeOf<
      string | undefined
    >();
  });

  test("mixed tuple", () => {
    expectTypeOf(only($typed<[string, number?]>())).toEqualTypeOf<
      string | undefined
    >();
  });
});

describe("readonly", () => {
  test("simple array", () => {
    expectTypeOf(only($typed<readonly number[]>())).toEqualTypeOf<
      number | undefined
    >();
  });

  test("1-prefix array", () => {
    expectTypeOf(only($typed<readonly [number, ...number[]]>())).toEqualTypeOf<
      number | undefined
    >();
  });

  test("1-prefix array of different types", () => {
    expectTypeOf(only($typed<readonly [string, ...number[]]>())).toEqualTypeOf<
      string | undefined
    >();
  });

  test("fixed tuple", () => {
    expectTypeOf(
      only($typed<readonly [number, string]>()),
    ).toEqualTypeOf<undefined>();
  });

  test("2-prefix array", () => {
    expectTypeOf(
      only($typed<readonly [number, number, ...number[]]>()),
    ).toEqualTypeOf<undefined>();
  });

  test("empty tuple", () => {
    expectTypeOf(only($typed<readonly []>())).toEqualTypeOf<undefined>();
  });

  test("1-suffix array of same type", () => {
    expectTypeOf(only($typed<readonly [...number[], number]>())).toEqualTypeOf<
      number | undefined
    >();
  });

  test("1-suffix array of different types", () => {
    expectTypeOf(only($typed<readonly [...string[], number]>())).toEqualTypeOf<
      number | string | undefined
    >();
  });

  test("optional tuple", () => {
    expectTypeOf(only($typed<readonly [string?, number?]>())).toEqualTypeOf<
      string | undefined
    >();
  });

  test("mixed tuple", () => {
    expectTypeOf(only($typed<readonly [string, number?]>())).toEqualTypeOf<
      string | undefined
    >();
  });
});

// https://github.com/remeda/remeda/issues/1353
test("union of tuple shapes", () => {
  expectTypeOf(only($typed<["a"] | ["b"] | ["c"]>())).toEqualTypeOf<
    "a" | "b" | "c"
  >();
});

test("union of an array and a single-item tuple", () => {
  expectTypeOf(only($typed<number[] | [string]>())).toEqualTypeOf<
    number | string | undefined
  >();
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(only([1])).toEqualTypeOf<number>();
});
