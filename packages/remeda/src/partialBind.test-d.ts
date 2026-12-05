/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types, unicorn/consistent-function-scoping */
import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../test/$missingPropertyType";
import { partialBind } from "./partialBind";

describe("simple case (all required, no rest params)", () => {
  const fn = (x: number, y: number, z: number | string): string =>
    `${x}, ${y}, and ${z}`;

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(fn)).toEqualTypeOf<
      (x: number, y: number, z: number | string) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(fn, 1)).toEqualTypeOf<
      (y: number, z: number | string) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(partialBind(fn, 1, 2, "a")).toEqualTypeOf<() => string>();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(fn, "a");
  });

  test("should not accept too many args", () => {
    // @ts-expect-error [ts2345] - too many args
    partialBind(fn, 1, 2, 3, 4);
  });

  test("should not accept array typed partial", () => {
    // @ts-expect-error [ts2345] - don't know how many args are bound
    partialBind(fn, ...([] as number[]));
  });

  test("should not accept tuple typed partial with suffix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(fn, ...([1, "a"] as [...number[], string]));
  });
});

describe("optional params", () => {
  const fn = (x: string, y = 123, isZ = true): string =>
    `${x}, ${y}, and ${isZ}`;

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(fn)).toEqualTypeOf<
      (x: string, y?: number, isZ?: boolean) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(fn, "hello")).toEqualTypeOf<
      (y?: number, isZ?: boolean) => string
    >();
  });

  test("should correctly type 2 partial args", () => {
    expectTypeOf(partialBind(fn, "hello", undefined)).toEqualTypeOf<
      (isZ?: boolean) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(partialBind(fn, "hello", undefined, false)).toEqualTypeOf<
      () => string
    >();
  });
});

describe("simple rest param case", () => {
  const fn = (...parts: string[]): string => parts.join("");

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(fn)).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(fn, "hello")).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(fn, 1);
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(partialBind(fn, ...([] as string[]))).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("rest param typed with TypeScript's internal `missing` type", () => {
    const values = $missingPropertyType();

    // `missing` is indistinguishable from `undefined` in the expected type.
    expectTypeOf(
      partialBind((...{ length }: typeof values) => length, ...values),
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });

  test("undefined bound to a rest param typed with TypeScript's internal `missing` type", () => {
    expectTypeOf(
      partialBind(
        (...{ length }: ReturnType<typeof $missingPropertyType>) => length,
        undefined,
      ),
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });

  test("should accept tuple typed partial arg with prefix", () => {
    expectTypeOf(
      partialBind(fn, ...(["hello"] as [string, ...string[]])),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should accept tuple typed partial arg with prefix and suffix", () => {
    expectTypeOf(
      partialBind(fn, ...(["hello", "world"] as [string, ...string[], string])),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should not accept tuple typed partial arg with incorrect prefix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(fn, ...([1, "hello"] as [number?, ...string[]]));
  });

  test("should not accept tuple typed partial arg with incorrect suffix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(fn, ...(["hello", 1] as [...string[], number]));
  });
});

describe("optional and rest param case", () => {
  const fn = (x: string, y = 123, ...parts: string[]): string =>
    `${x}, ${y}, and ${parts.join("")}`;

  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(fn)).toEqualTypeOf<
      (x: string, y?: number, ...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(fn, "hello")).toEqualTypeOf<
      (y?: number, ...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 2 partial args", () => {
    expectTypeOf(partialBind(fn, "hello", undefined)).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 3 partial args", () => {
    expectTypeOf(partialBind(fn, "hello", undefined, "world")).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should not accept wrong required arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(fn, 1);
  });

  test("should not accept wrong optional arg type", () => {
    // @ts-expect-error [ts2345] - This is correct; "hello" would be the second argument of fn.
    partialBind(fn, "hello", "world");
  });

  test("should not accept wrong rest arg type", () => {
    // @ts-expect-error [ts2345] - wrong rest arg type
    partialBind(fn, "hello", 123, 1);
  });

  test("should not accept incorrect tuple typed partial arg", () => {
    // @ts-expect-error [ts2345] - doesn't match optional
    partialBind(fn, ...([] as string[]));
  });

  test("should accept correct tuple typed partial arg", () => {
    expectTypeOf(
      partialBind(fn, ...(["hello"] as [string, number?, ...string[]])),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });
});

describe("union of parameter lists", () => {
  const fn = (
    ...args: [id: number] | [name: string, isActive: boolean]
  ): number => args.length;

  test("bound argument fits the longer list", () => {
    expectTypeOf(partialBind(fn, "a")).toEqualTypeOf<
      (isActive: boolean) => number
    >();
  });

  test("bound argument fits the shorter list", () => {
    expectTypeOf(partialBind(fn, 1)).toEqualTypeOf<() => number>();
  });

  test("bound argument fits an optional parameter", () => {
    const withOptional = (
      ...args:
        [id?: number, count?: number] | [name?: string, isActive?: boolean]
    ): number => args.length;

    expectTypeOf(partialBind(withOptional, "a")).toEqualTypeOf<
      (isActive?: boolean) => number
    >();
  });
});

describe("inside a generic function", () => {
  test("generic rest params", () => {
    const withGreeting = <Args extends unknown[], Return>(
      fn: (greeting: string, ...args: Args) => Return,
      // eslint-disable-next-line @typescript-eslint/explicit-function-return-type -- The test checks the return type that partialBind infers, an annotation would replace it.
    ) => partialBind(fn, "hello");

    expectTypeOf(
      withGreeting((greeting: string, count: number) => greeting.repeat(count)),
    ).toEqualTypeOf<(count: number) => string>();
  });

  test("generic rest item", () => {
    const withGreeting = <Item, Return>(
      fn: (greeting: string, ...items: Item[]) => Return,
      // eslint-disable-next-line @typescript-eslint/explicit-function-return-type -- The test checks the return type that partialBind infers, an annotation would replace it.
    ) => partialBind(fn, "hello");

    expectTypeOf(
      withGreeting((greeting: string, ...items: number[]) =>
        greeting.repeat(items.length),
      ),
    ).toEqualTypeOf<(...items: number[]) => string>();
  });
});

describe("known issues!", () => {
  test("does not support readonly rest params", () => {
    const fn = (...parts: readonly string[]): string => parts.join("");

    // @ts-expect-error [ts2345]: blocked on https://github.com/microsoft/TypeScript/issues/37193
    expectTypeOf(partialBind(fn)).toEqualTypeOf<
      // @ts-expect-error [ts2344]: blocked on https://github.com/microsoft/TypeScript/issues/37193
      (...parts: readonly string[]) => string
    >();
  });

  test("the bound function can't be annotated inside a generic function", () => {
    // `RemovePrefix` stays unresolved while `Args` is a type parameter, so
    // TypeScript can't tell that the bound function takes exactly `Args`.
    const withGreeting = <Args extends unknown[], Return>(
      fn: (greeting: string, ...args: Args) => Return,
    ): ((...args: Args) => Return) =>
      // @ts-expect-error [ts2322] -- The bound function takes exactly `Args`.
      partialBind(fn, "hello");

    expectTypeOf(
      withGreeting((greeting: string, count: number) => greeting.repeat(count)),
    ).toEqualTypeOf<(count: number) => string>();
  });
});
