import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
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
      | Record<number | string, NonEmptyArray<number>>
      | Record<number | string, NonEmptyArray<string>>
    >();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as number[] | string[], groupBy(identity())),
    ).toEqualTypeOf<
      | Record<number | string, NonEmptyArray<number>>
      | Record<number | string, NonEmptyArray<string>>
    >();
  });
});

describe("union of object arrays grouped by a discriminant", () => {
  type Cat = { type: "cat"; meow: number };
  type Dog = { type: "dog"; bark: string };

  test("data-first", () => {
    expectTypeOf(groupBy([] as Cat[] | Dog[], prop("type"))).toEqualTypeOf<
      | Partial<Record<"cat" | "dog", NonEmptyArray<Cat>>>
      | Partial<Record<"cat" | "dog", NonEmptyArray<Dog>>>
    >();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as Cat[] | Dog[], groupBy(prop("type"))),
    ).toEqualTypeOf<
      | Partial<Record<"cat" | "dog", NonEmptyArray<Cat>>>
      | Partial<Record<"cat" | "dog", NonEmptyArray<Dog>>>
    >();
  });
});

test("compiles inside a generic wrapper of the container", () => {
  // While the array is still a type parameter the result is deferred, and has
  // to stay assignable to groups of its items. The call inside the wrapper is
  // what's under test.
  const byKey = <T extends readonly { key: string }[]>(
    data: T,
  ): Record<string, NonEmptyArray<T[number]>> =>
    groupBy(data, ({ key }) => key);

  expectTypeOf(byKey([{ key: "a" }])).toEqualTypeOf<
    Record<string, NonEmptyArray<{ key: string }>>
  >();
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
  expectTypeOf(groupBy($typed<[1?, 2?]>(), constant("a"))).toEqualTypeOf<
    Partial<Record<"a", NonEmptyArray<1 | 2>>>
  >();
});

describe("known issues!", () => {
  test("a `prop` callback's result isn't a plain record inside a generic wrapper", () => {
    // `prop`'s key stays unresolved while the container is a type parameter, so
    // `BoundedPartial` can't tell whether the keys are bounded, and the result
    // stays a union with its `Partial` form.
    const byKey = <T extends readonly { key: string }[]>(
      data: T,
    ): Record<string, NonEmptyArray<T[number]>> =>
      // @ts-expect-error [ts2322] -- The keys are `string`, so the result is a plain record.
      groupBy(data, prop("key"));

    expectTypeOf(byKey([{ key: "a" }])).toEqualTypeOf<
      Record<string, NonEmptyArray<{ key: string }>>
    >();
  });
});
