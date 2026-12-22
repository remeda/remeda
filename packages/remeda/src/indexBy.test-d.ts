import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { identity } from "./identity";
import { indexBy } from "./indexBy";
import { pipe } from "./pipe";
import { prop } from "./prop";

describe("data-first", () => {
  test("simple array of objects", () => {
    const result = indexBy(
      [
        { dir: "left", code: 97 },
        { dir: "right", code: 100 },
      ],
      prop("code"),
    );

    expectTypeOf(result).toEqualTypeOf<
      Record<number, { dir: string; code: number }>
    >();
  });

  test("tuple of readonly objects", () => {
    const result = indexBy(
      [
        { dir: "left", code: 97 },
        { dir: "right", code: 100 },
      ] as const,
      prop("code"),
    );

    expectTypeOf(result).toEqualTypeOf<
      Partial<
        Record<
          97 | 100,
          | { readonly dir: "left"; readonly code: 97 }
          | { readonly dir: "right"; readonly code: 100 }
        >
      >
    >();
  });
});

describe("data-last", () => {
  test("simple array of objects", () => {
    const result = pipe(
      [
        { dir: "left", code: 97 },
        { dir: "right", code: 100 },
      ],
      indexBy(prop("code")),
    );

    expectTypeOf(result).toEqualTypeOf<
      Record<number, { dir: string; code: number }>
    >();
  });

  test("tuple of readonly objects", () => {
    const result = pipe(
      [
        { dir: "left", code: 97 },
        { dir: "right", code: 100 },
      ] as const,
      indexBy(prop("code")),
    );

    expectTypeOf(result).toEqualTypeOf<
      Partial<
        Record<
          97 | 100,
          | { readonly dir: "left"; readonly code: 97 }
          | { readonly dir: "right"; readonly code: 100 }
        >
      >
    >();
  });
});

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(
      indexBy($typed<number[] | string[]>(), identity()),
    ).toEqualTypeOf<
      Record<number | string, number> | Record<number | string, string>
    >();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe($typed<number[] | string[]>(), indexBy(identity())),
    ).toEqualTypeOf<
      Record<number | string, number> | Record<number | string, string>
    >();
  });
});

test("compiles inside a generic wrapper of the container", () => {
  // While the array is still a type parameter the result is deferred, and has
  // to stay assignable to records of its items. The call inside the wrapper is
  // what's under test.
  const byKey = <T extends readonly { key: string }[]>(
    data: T,
  ): Record<string, T[number]> => indexBy(data, ({ key }) => key);

  expectTypeOf(byKey([{ key: "a" }])).toEqualTypeOf<
    Record<string, { key: string }>
  >();
});

test("inline array of differently-shaped objects", () => {
  indexBy([{ a: 1 }, { a: 2, b: "x" }], ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return a;
  });
});

test("callback items of a tuple with optional items", () => {
  indexBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return "a";
  });
});

describe("known issues!", () => {
  test("a `prop` callback's result isn't a plain record inside a generic wrapper", () => {
    // `prop`'s key stays unresolved while the container is a type parameter, so
    // `BoundedPartial` can't tell whether the keys are bounded, and the result
    // stays a union with its `Partial` form.
    const byKey = <T extends readonly { key: string }[]>(
      data: T,
    ): Record<string, T[number]> =>
      // @ts-expect-error [ts2322] -- The keys are `string`, so the result is a plain record.
      indexBy(data, prop("key"));

    expectTypeOf(byKey([{ key: "a" }])).toEqualTypeOf<
      Record<string, { key: string }>
    >();
  });
});
