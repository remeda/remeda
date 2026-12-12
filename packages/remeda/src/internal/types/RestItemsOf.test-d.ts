import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../../../test/$missingPropertyType";
import { $typed } from "../../../test/$typed";
import type { RestItemsOf } from "./RestItemsOf";

declare function restItemsOf<T extends readonly unknown[]>(
  data: T,
): RestItemsOf<T>;

declare function withPlainArray<T extends readonly unknown[]>(
  data: T,
): [RestItemsOf<T>, T[number][]];

describe("tuples without a rest item", () => {
  test("empty tuple", () => {
    expectTypeOf(restItemsOf($typed<[]>())).toEqualTypeOf<[]>();
  });

  test("fixed tuple", () => {
    expectTypeOf(restItemsOf([1, "a"] as [number, string])).toEqualTypeOf<[]>();
  });

  test("optional tuple", () => {
    expectTypeOf(restItemsOf([] as [number?, string?])).toEqualTypeOf<[]>();
  });

  test("mixed tuple", () => {
    expectTypeOf(restItemsOf([1] as [number, string?])).toEqualTypeOf<[]>();
  });

  test("readonly tuple", () => {
    expectTypeOf(restItemsOf([1, "a"] as const)).toEqualTypeOf<[]>();
  });
});

describe("arrays", () => {
  test("array", () => {
    expectTypeOf(restItemsOf([] as number[])).toEqualTypeOf<number[]>();
  });

  test("fixed-prefix array", () => {
    expectTypeOf(restItemsOf([1] as [number, ...boolean[]])).toEqualTypeOf<
      boolean[]
    >();
  });

  test("optional-prefix array", () => {
    expectTypeOf(restItemsOf([] as [number?, ...boolean[]])).toEqualTypeOf<
      boolean[]
    >();
  });

  test("mixed-prefix array", () => {
    expectTypeOf(
      restItemsOf([1] as [number, string?, ...boolean[]]),
    ).toEqualTypeOf<boolean[]>();
  });

  test("fixed-suffix array", () => {
    expectTypeOf(restItemsOf([1] as [...boolean[], number])).toEqualTypeOf<
      boolean[]
    >();
  });

  test("fixed-elements array", () => {
    expectTypeOf(
      restItemsOf([1, "a"] as [number, ...boolean[], string]),
    ).toEqualTypeOf<boolean[]>();
  });

  test("readonly array", () => {
    expectTypeOf(restItemsOf([] as readonly number[])).toEqualTypeOf<
      number[]
    >();
  });

  test("readonly fixed-elements array", () => {
    expectTypeOf(
      restItemsOf([1, "a"] as readonly [number, ...boolean[], string]),
    ).toEqualTypeOf<boolean[]>();
  });

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- An unresolved type parameter is what's under test, so nothing infers it.
  test("rest item of a type parameter", <T>() => {
    expectTypeOf(restItemsOf($typed<[T, ...T[]]>())).toEqualTypeOf<T[]>();
  });

  test("identical to a plain array next to it", () => {
    // An array type that TypeScript resolves lazily prints the same as the
    // plain one, but a tuple holding both isn't identical to a tuple of two
    // plain ones.
    expectTypeOf(withPlainArray([] as number[])).toEqualTypeOf<
      [number[], number[]]
    >();
  });
});

describe("interfaces that extend an array", () => {
  test("mutable", () => {
    expectTypeOf(restItemsOf($typed<RegExpMatchArray>())).toEqualTypeOf<
      string[]
    >();
  });

  test("readonly", () => {
    expectTypeOf(restItemsOf($typed<TemplateStringsArray>())).toEqualTypeOf<
      string[]
    >();
  });
});

describe("intersections", () => {
  test("tagged tuple", () => {
    expectTypeOf(
      restItemsOf($typed<Tagged<[number, string], "brand">>()),
    ).toEqualTypeOf<[]>();
  });

  test("tagged array", () => {
    expectTypeOf(
      restItemsOf($typed<Tagged<string[], "brand">>()),
    ).toEqualTypeOf<string[]>();
  });

  test("array with a literal length", () => {
    expectTypeOf(restItemsOf($typed<number[] & { length: 3 }>())).toEqualTypeOf<
      []
    >();
  });
});

describe("undefined items", () => {
  test("undefined rest item", () => {
    expectTypeOf(restItemsOf([] as (number | undefined)[])).toEqualTypeOf<
      (number | undefined)[]
    >();
  });

  test("rest item typed with TypeScript's internal `missing` type", () => {
    // `missing` is indistinguishable from `undefined` in the expected type.
    expectTypeOf(restItemsOf($missingPropertyType())).toEqualTypeOf<
      (string | undefined)[]
    >();
  });
});

describe("unions", () => {
  test("union of tuples", () => {
    expectTypeOf(restItemsOf([] as [] | [number, string])).toEqualTypeOf<[]>();
  });

  test("union of arrays", () => {
    expectTypeOf(restItemsOf([] as boolean[] | number[])).toEqualTypeOf<
      boolean[] | number[]
    >();
  });

  test("union of an array and a tuple", () => {
    expectTypeOf(restItemsOf([] as boolean[] | [number, string])).toEqualTypeOf<
      boolean[] | []
    >();
  });
});
