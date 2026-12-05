import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { fromEntries } from "./fromEntries";

describe("readonly inputs", () => {
  test("trivial empty case", () => {
    const result = fromEntries([] as const);

    expectTypeOf(result).toEqualTypeOf({} as const);
  });

  test("trivial single entry const case", () => {
    const result = fromEntries([["a", 1]] as const);

    expectTypeOf(result).toEqualTypeOf<{ a: 1 }>();
  });

  test("trivial multi entry const case", () => {
    const result = fromEntries([
      ["a", 1],
      ["b", 2],
      ["c", 3],
    ] as const);

    expectTypeOf(result).toEqualTypeOf<{ a: 1; b: 2; c: 3 }>();
  });

  test("empty well defined array", () => {
    const result = fromEntries(
      [] as readonly (["a", 1] | ["b", 2] | ["c", 3])[],
    );

    expectTypeOf(result).toEqualTypeOf<{ a?: 1; b?: 2; c?: 3 }>();
  });

  test("mixed tuple with rest (first)", () => {
    const result = fromEntries([["a", 1]] as readonly [
      ["a", 1],
      ...(readonly (["b", 2] | ["c", 3])[]),
    ]);

    expectTypeOf(result).toEqualTypeOf<{ a: 1; b?: 2; c?: 3 }>();
  });

  test("mixed tuple with rest (last)", () => {
    const result = fromEntries([["a", 1]] as readonly [
      ...(readonly (["b", 2] | ["c", 3])[]),
      ["a", 1],
    ]);

    expectTypeOf(result).toEqualTypeOf<{ a: 1; b?: 2; c?: 3 }>();
  });

  test("empty generic type", () => {
    const result = fromEntries([] as readonly (readonly [string, boolean])[]);

    expectTypeOf(result).toEqualTypeOf<Record<string, boolean>>();
  });

  test("mixed literals and generics", () => {
    const result = fromEntries([["a", 1]] as readonly (
      readonly ["a", 1] | readonly [`testing_${string}`, boolean]
    )[]);

    expectTypeOf(result).toEqualTypeOf<{
      [x: `testing_${string}`]: boolean | undefined;
      a?: 1;
    }>();
  });

  test("array with literal keys", () => {
    const result = fromEntries([["a", "d"]] as readonly (readonly [
      "a" | "b" | "c",
      "d",
    ])[]);

    expectTypeOf(result).toEqualTypeOf<Partial<Record<"a" | "b" | "c", "d">>>();
  });

  test("backwards compatibility (number)", () => {
    const result = fromEntries([[1, 123]] as readonly (readonly [
      number,
      123,
    ])[]);

    expectTypeOf(result).toEqualTypeOf<Record<number, 123>>();
  });

  test("backwards compatibility (string)", () => {
    const result = fromEntries([["a", 123]] as readonly (readonly [
      string,
      123,
    ])[]);

    expectTypeOf(result).toEqualTypeOf<Record<string, 123>>();
  });
});

describe("non-readonly inputs", () => {
  test("trivial empty case", () => {
    const result = fromEntries([]);

    expectTypeOf(result).toEqualTypeOf({} as const);
  });

  test("trivial single entry const case", () => {
    const result = fromEntries([["a", 1]]);

    expectTypeOf(result).toEqualTypeOf<Record<string, number>>();
  });

  test("trivial multi entry const case", () => {
    const result = fromEntries([
      ["a", 1],
      ["b", 2],
      ["c", 3],
    ]);

    expectTypeOf(result).toEqualTypeOf<Record<string, number>>();
  });

  test("empty well defined array", () => {
    const result = fromEntries([] as (["a", 1] | ["b", 2] | ["c", 3])[]);

    expectTypeOf(result).toEqualTypeOf<{ a?: 1; b?: 2; c?: 3 }>();
  });

  test("mixed tuple with rest (first)", () => {
    const result = fromEntries([["a", 1]] as [
      ["a", 1],
      ...(["b", 2] | ["c", 3])[],
    ]);

    expectTypeOf(result).toEqualTypeOf<{ a: 1; b?: 2; c?: 3 }>();
  });

  test("mixed tuple with rest (last)", () => {
    const result = fromEntries([["a", 1]] as [
      ...(["b", 2] | ["c", 3])[],
      ["a", 1],
    ]);

    expectTypeOf(result).toEqualTypeOf<{ a: 1; b?: 2; c?: 3 }>();
  });

  test("empty generic type", () => {
    const result = fromEntries([] as [string, boolean][]);

    expectTypeOf(result).toEqualTypeOf<Record<string, boolean>>();
  });

  test("mixed literals and generics", () => {
    const result = fromEntries([["a", 1]] as (
      ["a", 1] | [`testing_${string}`, boolean]
    )[]);

    expectTypeOf(result).toEqualTypeOf<{
      [x: `testing_${string}`]: boolean | undefined;
      a?: 1;
    }>();
  });

  test("array with literal keys", () => {
    const result = fromEntries([["a", "d"]] as (readonly [
      "a" | "b" | "c",
      "d",
    ])[]);

    expectTypeOf(result).toEqualTypeOf<Partial<Record<"a" | "b" | "c", "d">>>();
  });

  test("backwards compatibility (number)", () => {
    const result = fromEntries([[1, 123]] as [number, 123][]);

    expectTypeOf(result).toEqualTypeOf<Record<number, 123>>();
  });

  test("backwards compatibility (string)", () => {
    const result = fromEntries([["a", 123]] as [string, 123][]);

    expectTypeOf(result).toEqualTypeOf<Record<string, 123>>();
  });

  test("symbol keys", () => {
    expectTypeOf(
      fromEntries([[Symbol("a"), 123]] as [symbol, 123][]),
    ).toEqualTypeOf<Record<symbol, 123>>();
  });

  test("string and number keys", () => {
    expectTypeOf(
      fromEntries([["a", 123]] as [string | number, 123][]),
    ).toEqualTypeOf<Record<string, 123>>();
  });
});

describe("inline entries", () => {
  test("literal keys", () => {
    expectTypeOf(
      fromEntries([
        ["a" as const, 1],
        ["b" as const, "x"],
      ]),
    ).toEqualTypeOf<{ a: number; b: string }>();
  });

  test("wide keys with different values", () => {
    expectTypeOf(
      fromEntries([
        ["a", 1],
        ["b", "x"],
      ]),
    ).toEqualTypeOf<Record<string, number | string>>();
  });

  test("literal and wide keys", () => {
    expectTypeOf(
      fromEntries([
        ["a" as const, 1],
        ["b", "x"],
      ]),
    ).toEqualTypeOf<Record<string, number | string>>();
  });
});

describe("compiles inside a generic wrapper", () => {
  test("literal keys", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `fromEntries` matters here, not how the wrapper is written.
    const valueOfA = <T extends readonly (readonly ["a", 1])[]>(data: T) =>
      fromEntries(data).a;

    expectTypeOf(valueOfA([["a", 1]])).toEqualTypeOf<1 | undefined>();
  });

  test("wide keys", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `fromEntries` matters here, not how the wrapper is written.
    const valueOfA = <T extends readonly (readonly [string, 1])[]>(data: T) =>
      fromEntries(data)["a"];

    expectTypeOf(valueOfA([["a", 1]])).toEqualTypeOf<1 | undefined>();
  });
});

test("tuple with optional items", () => {
  expectTypeOf(fromEntries($typed<[["a", 1]?, ["b", 2]?]>())).toEqualTypeOf<{
    a?: 1;
    b?: 2;
  }>();
});

test("tuple with a union of entries", () => {
  expectTypeOf(
    fromEntries($typed<[["a", 1] | ["b", 2], ["c", 3]]>()),
  ).toEqualTypeOf<{ a: 1; c: 3 } | { b: 2; c: 3 }>();
});

test("tuple entry with a union of keys", () => {
  expectTypeOf(fromEntries($typed<[["a" | "b", 1]]>())).toEqualTypeOf<
    { a: 1 } | { b: 1 }
  >();
});
