/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types, unicorn/consistent-function-scoping */
import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../test/$missingPropertyType";
import { partialLastBind } from "./partialLastBind";

describe("simple case (all required, no rest params)", () => {
  const fn = (x: number, y: number, z: number | string): string =>
    `${x}, ${y}, and ${z}`;

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialLastBind(fn)).toEqualTypeOf<
      (x: number, y: number, z: number | string) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialLastBind(fn, 3)).toEqualTypeOf<
      (x: number, y: number) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(partialLastBind(fn, 1, 2, "c")).toEqualTypeOf<() => string>();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(fn, "b", "c");
  });

  test("should not accept too many args", () => {
    // @ts-expect-error [ts2345] - too many args
    partialLastBind(fn, 1, 2, 3, 4);
  });

  test("should not accept array typed partial", () => {
    // @ts-expect-error [ts2345] - don't know how many args are bound
    partialLastBind(fn, ...([] as number[]));
  });

  test("should not accept tuple typed partial with prefix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(fn, ...(["a", 1] as [string, ...number[]]));
  });
});

describe("optional params", () => {
  const fn = (x: string, y = 123, isZ = true): string =>
    `${x}, ${y}, and ${isZ}`;

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialLastBind(fn)).toEqualTypeOf<
      (x: string, y?: number, isZ?: boolean) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialLastBind(fn, false)).toEqualTypeOf<
      (x: string, y?: number) => string
    >();
  });

  test("should correctly type 2 partial args", () => {
    expectTypeOf(partialLastBind(fn, undefined, false)).toEqualTypeOf<
      (x: string) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(partialLastBind(fn, "hello", undefined, false)).toEqualTypeOf<
      () => string
    >();
  });
});

describe("simple rest param case", () => {
  const fn = (...parts: string[]): string => parts.join("");

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialLastBind(fn)).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialLastBind(fn, "hello")).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(fn, 1);
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(partialLastBind(fn, ...([] as [...string[]]))).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("rest param typed with TypeScript's internal `missing` type", () => {
    const values = $missingPropertyType();

    // `missing` is indistinguishable from `undefined` in the expected type.
    expectTypeOf(
      partialLastBind((...{ length }: typeof values) => length, ...values),
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });

  test("undefined bound to a rest param typed with TypeScript's internal `missing` type", () => {
    expectTypeOf(
      partialLastBind(
        (...{ length }: ReturnType<typeof $missingPropertyType>) => length,
        undefined,
      ),
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });

  test("should accept tuple typed partial arg with prefix", () => {
    expectTypeOf(
      partialLastBind(fn, ...(["hello"] as [string, ...string[]])),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should accept tuple typed partial arg with prefix and suffix", () => {
    expectTypeOf(
      partialLastBind(
        fn,
        ...(["hello", "world"] as [string, ...string[], string]),
      ),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should not accept tuple typed partial arg with incorrect prefix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(fn, ...([1, "hello"] as [number?, ...string[]]));
  });

  test("should not accept tuple typed partial arg with incorrect suffix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(fn, ...(["hello", 1] as [...string[], number]));
  });
});

describe("union of parameter lists", () => {
  const fn = (
    ...args: [id: number] | [name: string, isActive: boolean]
  ): number => args.length;

  test("bound argument fits the longer list", () => {
    expectTypeOf(partialLastBind(fn, true)).toEqualTypeOf<
      (name: string) => number
    >();
  });

  test("bound argument fits the shorter list", () => {
    expectTypeOf(partialLastBind(fn, 1)).toEqualTypeOf<() => number>();
  });

  test("bound argument fits an optional parameter", () => {
    const withOptional = (
      ...args: [id: number, count?: number] | [name: string, isActive?: boolean]
    ): number => args.length;

    expectTypeOf(partialLastBind(withOptional, true)).toEqualTypeOf<
      (name: string) => number
    >();
  });
});

describe("inside a generic function", () => {
  test("generic rest params", () => {
    const withGreeting = <Args extends unknown[], Return>(
      fn: (...args: [...args: Args, greeting: string]) => Return,
      // eslint-disable-next-line @typescript-eslint/explicit-function-return-type -- The test checks the return type that partialLastBind infers, an annotation would replace it.
    ) => partialLastBind(fn, "hello");

    expectTypeOf(
      withGreeting((count: number, greeting: string) => greeting.repeat(count)),
    ).toEqualTypeOf<(count: number) => string>();
  });
});

describe("known issues!", () => {
  test("does not support readonly rest params", () => {
    const fn = (...parts: readonly string[]): string => parts.join("");

    // @ts-expect-error [ts2345]: blocked on https://github.com/microsoft/TypeScript/issues/37193
    expectTypeOf(partialLastBind(fn)).toEqualTypeOf<
      // @ts-expect-error [ts2344]: blocked on https://github.com/microsoft/TypeScript/issues/37193
      (...parts: readonly string[]) => string
    >();
  });

  test("the bound function can't be annotated inside a generic function", () => {
    // `RemoveSuffix` stays unresolved while `Args` is a type parameter, so
    // TypeScript can't tell that the bound function takes exactly `Args`.
    const withGreeting = <Args extends unknown[], Return>(
      fn: (...args: [...args: Args, greeting: string]) => Return,
    ): ((...args: Args) => Return) =>
      // @ts-expect-error [ts2322] -- The bound function takes exactly `Args`.
      partialLastBind(fn, "hello");

    expectTypeOf(
      withGreeting((count: number, greeting: string) => greeting.repeat(count)),
    ).toEqualTypeOf<(count: number) => string>();
  });

  describe("does not support optional AND rest params", () => {
    const fn = (x: string, y = 123, ...parts: string[]): string =>
      `${x}, ${y}, and ${parts.join("")}`;

    expectTypeOf(partialLastBind(fn, "hello")).toEqualTypeOf<
      // @ts-expect-error [ts2344]: I don't think this is possible on the type-level?
      // We don't know whether "hello" is in x or parts.
      (x: string, y?: number, ...parts: readonly string[]) => string
    >();
  });
});
