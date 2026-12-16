import type { EmptyObject } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import type { NTuple } from "./internal/types/NTuple";
import { mergeAll } from "./mergeAll";

describe("arrays", () => {
  test("custom case", () => {
    // based on https://github.com/remeda/remeda/issues/918

    const userUnionArray: readonly (
      | { id: string; phone: number }
      | { id: string; phone: string }
      | { id: string; name: string; optionalTitle?: string }
    )[] = [];

    const mergedUserUnion = mergeAll(userUnionArray);

    expectTypeOf(mergedUserUnion).toEqualTypeOf<
      | EmptyObject
      | {
          id: string;
          phone?: string | number;
          name?: string;
          optionalTitle?: string;
        }
    >();
  });

  test("should produce the same type when the type isn't a union", () => {
    const input: readonly { a: string; b: number; c: boolean }[] = [];
    const result = mergeAll(input);

    expectTypeOf(result).toEqualTypeOf<
      EmptyObject | { a: string; b: number; c: boolean }
    >();
  });

  describe("optionality", () => {
    test("should keep non-optional fields shared across all union members non-optional, with the rest being converted into optionals", () => {
      // the only real change is c and e becoming optional, because they aren't shared across all union members and they aren't already optional

      const input: readonly (
        | { a?: number; b: string; c: number }
        | { a?: number; b: string; d?: boolean }
        | { a?: number; b: string; c: number; e: string }
      )[] = [];
      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<
        | EmptyObject
        | { a?: number; b: string; c?: number; d?: boolean; e?: string }
      >();
    });

    test("should preserve undefined in fields when converting fields from non-optional to optional", () => {
      const input: readonly (
        { a: string } | { a: string; b: string | undefined; c: undefined }
      )[] = [];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<
        EmptyObject | { a: string; b?: string | undefined; c?: undefined }
      >();
    });

    test("should prefer optional over non-optional when the same field across all members of the union has different optionalities, because it is type safe", () => {
      // there is no "optionality union", we should prefer the safer option for these ambiguities
      const input: readonly (
        { a?: number } | { a: number } | { a?: number; b: string }
      )[] = [];
      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<
        EmptyObject | { a?: number; b?: string }
      >();
    });
  });

  describe("should merge different types on same fields into a union", () => {
    test("when the types are different, they form a union", () => {
      const input: readonly (
        { a: number; b: string } | { a: string; b: string }
      )[] = [];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<
        EmptyObject | { a: string | number; b: string }
      >();
    });

    test("when the fields are unions, they are combined into a single union", () => {
      const input: readonly (
        { a: number | boolean; b: string } | { a: string | Date; b: string }
      )[] = [];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<
        EmptyObject | { a: string | number | boolean | Date; b: string }
      >();
    });

    test("when the field has two different intersections, it becomes the union of the intersections", () => {
      const input: readonly (
        | { a: { a1: string } & { b1: string }; b: string }
        | { a: { a2: string } & { b2: string }; b: string }
      )[] = [];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<
        | EmptyObject
        | {
            a:
              | ({ a1: string } & { b1: string })
              | ({ a2: string } & { b2: string });
            b: string;
          }
      >();
    });
  });
});

describe("nonempty arrays", () => {
  test("the return type should not include the possibility of returning a nonempty object given a nonempty array with nonempty objects", () => {
    const input: [
      { a: number; b: string } | { a: string; b: string },
      ...(readonly ({ a: number; b: string } | { a: string; b: string })[]),
    ] = [{ a: 1, b: "b" }];

    const result = mergeAll(input);

    expectTypeOf(result).toEqualTypeOf<{ a: string | number; b: string }>();
  });

  test("required item after the rest items", () => {
    expectTypeOf(
      mergeAll($typed<[...{ a: number }[], { a: string }]>()),
    ).toEqualTypeOf<{ a: string | number }>();
  });
});

describe("tuples", () => {
  describe("the fields of the rightmost item should have the greatest priority in overrides", () => {
    test("0 types", () => {
      const input: [] = [];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<EmptyObject>();
    });

    test("1 types", () => {
      const input: [{ a: 1; b: 1 }] = [{ a: 1, b: 1 }];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<{ a: 1; b: 1 }>();
    });

    test("2 types", () => {
      const input: [{ a: 1; b: 1 }, { a: 2 }] = [{ a: 1, b: 1 }, { a: 2 }];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<{ a: 2; b: 1 }>();
    });

    test("3 types", () => {
      const input: [{ a: 1; b: 1 }, { a: 2 }, { a: 3 }] = [
        { a: 1, b: 1 },
        { a: 2 },
        { a: 3 },
      ];

      const result = mergeAll(input);

      expectTypeOf(result).toEqualTypeOf<{ a: 3; b: 1 }>();
    });
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(mergeAll([{ a: 1 }, { a: "x", b: true }])).toEqualTypeOf<{
    a: string;
    b: boolean;
  }>();
});

test("empty array literal", () => {
  expectTypeOf(mergeAll([])).toEqualTypeOf<EmptyObject>();
});

test("long tuple", () => {
  expectTypeOf(
    // TypeScript 5.8 and earlier hit their depth limit at about 70 items.
    mergeAll($typed<[...NTuple<{ a: 1 }, 30>, ...NTuple<{ b: 2 }, 30>]>()),
  ).toEqualTypeOf<{ a: 1; b: 2 }>();
});

test("tuple with optional items", () => {
  expectTypeOf(mergeAll($typed<[{ a: 1 }, { b: 2 }?]>())).toEqualTypeOf<
    { a: 1 } | { a: 1; b: 2 }
  >();
});
