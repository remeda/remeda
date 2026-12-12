import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { groupBy } from "./groupBy";
import { identity } from "./identity";
import type { NonEmptyArray } from "./internal/types/NonEmptyArray";
import { pipe } from "./pipe";
import { prop } from "./prop";

test("union of string literals", () => {
  const data = groupBy(
    [
      { a: "cat", b: 123 },
      { a: "dog", b: 456 },
    ] as const,
    prop("a"),
  );

  expectTypeOf(data).toEqualTypeOf<
    Partial<
      Record<
        "cat" | "dog",
        NonEmptyArray<
          | { readonly a: "cat"; readonly b: 123 }
          | { readonly a: "dog"; readonly b: 456 }
        >
      >
    >
  >();
});

test("union of number literals", () => {
  const data = groupBy(
    [
      { a: "cat", b: 123 },
      { a: "dog", b: 456 },
    ] as const,
    prop("b"),
  );

  expectTypeOf(data).toEqualTypeOf<
    Partial<
      Record<
        123 | 456,
        NonEmptyArray<
          | { readonly a: "cat"; readonly b: 123 }
          | { readonly a: "dog"; readonly b: 456 }
        >
      >
    >
  >();
});

test("string", () => {
  const data = groupBy(
    [
      { a: "cat", b: 123 },
      { a: "dog", b: 456 },
    ] as const,
    (x): string => x.a,
  );

  expectTypeOf(data).toEqualTypeOf<
    Record<
      string,
      NonEmptyArray<
        | { readonly a: "cat"; readonly b: 123 }
        | { readonly a: "dog"; readonly b: 456 }
      >
    >
  >();
});

test("number", () => {
  const data = groupBy(
    [
      { a: "cat", b: 123 },
      { a: "dog", b: 456 },
    ] as const,
    (x): number => x.b,
  );

  expectTypeOf(data).toEqualTypeOf<
    Record<
      number,
      NonEmptyArray<
        | { readonly a: "cat"; readonly b: 123 }
        | { readonly a: "dog"; readonly b: 456 }
      >
    >
  >();
});

test("string | number", () => {
  const data = groupBy(
    [
      { a: "cat", b: 123 },
      { a: "dog", b: 456 },
    ] as const,
    (x): number | string => x.b,
  );

  expectTypeOf(data).toEqualTypeOf<
    Record<
      number | string,
      NonEmptyArray<
        | { readonly a: "cat"; readonly b: 123 }
        | { readonly a: "dog"; readonly b: 456 }
      >
    >
  >();
});

describe("filtering on undefined grouper result", () => {
  test("regular", () => {
    const { even, ...rest } = groupBy([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], (x) =>
      x % 2 === 0 ? "even" : undefined,
    );

    expectTypeOf(rest).toEqualTypeOf({} as const);
  });

  test("indexed", () => {
    const { even, ...rest } = groupBy(
      ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
      (_, index) => (index % 2 === 0 ? "even" : undefined),
    );

    expectTypeOf(rest).toEqualTypeOf({} as const);
  });
});

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(groupBy([] as number[] | string[], identity())).toEqualTypeOf<
      Record<number | string, NonEmptyArray<number | string>>
    >();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as number[] | string[], groupBy(identity())),
    ).toEqualTypeOf<Record<number | string, NonEmptyArray<number | string>>>();
  });
});

describe("union of object arrays grouped by a discriminant", () => {
  type Cat = { type: "cat"; meow: number };
  type Dog = { type: "dog"; bark: string };

  test("data-first", () => {
    expectTypeOf(groupBy([] as Cat[] | Dog[], prop("type"))).toEqualTypeOf<
      Partial<Record<"cat" | "dog", NonEmptyArray<Cat | Dog>>>
    >();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as Cat[] | Dog[], groupBy(prop("type"))),
    ).toEqualTypeOf<Partial<Record<"cat" | "dog", NonEmptyArray<Cat | Dog>>>>();
  });
});

test("inline array of differently-shaped objects", () => {
  groupBy([{ a: 1 }, { a: 2, b: "x" }], ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return a;
  });
});

test("callback items of a tuple with optional items", () => {
  groupBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return "a";
  });
});

test("tuple with optional items", () => {
  expectTypeOf(groupBy($typed<[1?, 2?]>(), () => "a")).toEqualTypeOf<
    Partial<Record<"a", NonEmptyArray<1 | 2>>>
  >();
});
