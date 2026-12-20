/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types --
 * See the known issue below, regarding issue
 * https://github.com/microsoft/TypeScript/issues/37193 which breaks type
 * inference on readonly rest params.
 */

import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../test/$missingPropertyType";
import { $typed } from "../test/$typed";
import type { NTuple } from "./internal/types/NTuple";
import { partialLastBind } from "./partialLastBind";

declare function requiredParams(
  x: number,
  y: number,
  z: number | string,
): string;

declare function optionalParams(x: string, y?: number, isZ?: boolean): string;

declare function restParams(...parts: string[]): string;

declare function requiredAndRestParams(x: string, ...parts: string[]): string;

declare function optionalAndRestParams(
  x: string,
  y?: number,
  ...parts: string[]
): string;

declare function optionalAndUnknownRestParams(
  x?: string,
  ...parts: unknown[]
): string;

declare function multipleRequiredAndRestParams(
  x: number,
  y: string,
  ...parts: string[]
): string;

declare function requiredOptionalAndRestParams(
  x: number,
  y?: string,
  ...parts: string[]
): string;

declare function multipleOptionalAndRestParams(
  x?: number,
  y?: string,
  z?: number,
  isW?: boolean,
  ...parts: string[]
): string;

declare function ambiguousOptionalAndRestParams(
  x: number,
  y: string,
  z?: number,
  ...parts: string[]
): string;

declare function unionOfRequiredParams(
  ...args: [x: number] | [y: string, isZ: boolean]
): number;

declare function unionOfOptionalParams(
  ...args: [x: number, y?: number] | [z: string, isW?: boolean]
): number;

declare function unionOfShorterAndLongerParams(
  ...args: [y: string] | [x: number, y: string]
): number;

declare function unionOfOptionalAndRestAndRequiredParams(
  ...args:
    | [x: string, y: number, isZ?: boolean, ...parts: string[]]
    | [x: number, y: string]
): number;

declare function unionOfNumberLastAndArrayParams(
  ...args: [...parts: string[], x: number] | string[]
): number;

declare function unionOfStringLastAndNumberHeadParams(
  ...args: [...parts: string[], x: string] | [x: number, ...parts: string[]]
): number;

declare function unionOfNumberRestAndArrayParams(
  ...args: [x: string, ...parts: number[]] | string[]
): number;

declare function unionOfOptionalAndArrayParams(
  ...args: [x?: string] | string[]
): number;

declare function unionOfWideLastAndArrayParams(
  ...args: [...parts: string[], x: string | number] | string[]
): number;

declare function readonlyRestParams(...parts: readonly string[]): string;

declare function missingRestParams(
  ...parts: ReturnType<typeof $missingPropertyType>
): number;

describe("simple case (all required, no rest params)", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialLastBind(requiredParams)).toEqualTypeOf<
      (x: number, y: number, z: number | string) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialLastBind(requiredParams, 3)).toEqualTypeOf<
      (x: number, y: number) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(partialLastBind(requiredParams, 1, 2, "c")).toEqualTypeOf<
      () => string
    >();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(requiredParams, "b", "c");
  });

  test("should not accept too many args", () => {
    // @ts-expect-error [ts2345] - too many args
    partialLastBind(requiredParams, 1, 2, 3, 4);
  });

  test("should not accept array typed partial", () => {
    // @ts-expect-error [ts2345] - don't know how many args are bound
    partialLastBind(requiredParams, ...$typed<number[]>());
  });

  test("should not accept tuple typed partial with prefix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(requiredParams, ...$typed<[string, ...number[]]>());
  });
});

describe("optional params", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialLastBind(optionalParams)).toEqualTypeOf<
      (x: string, y?: number, isZ?: boolean) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    // `false` binds to `isZ` only when `y` is passed.
    expectTypeOf(partialLastBind(optionalParams, false)).toEqualTypeOf<
      (x: string, y: number | undefined) => string
    >();
  });

  test("should skip optional params the partial arg can't take", () => {
    expectTypeOf(partialLastBind(optionalParams, 123)).toEqualTypeOf<
      (x: string) => string
    >();
  });

  test("should skip all optional params", () => {
    expectTypeOf(partialLastBind(optionalParams, "hello")).toEqualTypeOf<
      () => string
    >();
  });

  test("should correctly type 2 partial args", () => {
    expectTypeOf(
      partialLastBind(optionalParams, undefined, false),
    ).toEqualTypeOf<(x: string) => string>();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(
      partialLastBind(optionalParams, "hello", undefined, false),
    ).toEqualTypeOf<() => string>();
  });
});

describe("simple rest param case", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialLastBind(restParams)).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialLastBind(restParams, "hello")).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(restParams, 1);
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(
      partialLastBind(restParams, ...$typed<string[]>()),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should accept tuple typed partial arg with prefix", () => {
    expectTypeOf(
      partialLastBind(restParams, ...$typed<[string, ...string[]]>()),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should accept tuple typed partial arg with prefix and suffix", () => {
    expectTypeOf(
      partialLastBind(restParams, ...$typed<[string, ...string[], string]>()),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should not accept tuple typed partial arg with incorrect prefix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(restParams, ...$typed<[number?, ...string[]]>());
  });

  test("should not accept tuple typed partial arg with incorrect suffix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialLastBind(restParams, ...$typed<[...string[], number]>());
  });
});

describe("typescript's internal `missing` type", () => {
  test("rest param typed", () => {
    expectTypeOf(
      partialLastBind(missingRestParams, ...$missingPropertyType()),
      // `missing` is indistinguishable from `undefined` in the expected type.
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });

  test("bound argument", () => {
    expectTypeOf(
      partialLastBind(
        missingRestParams,
        // The item's `missing` part is what accepts `undefined`: a rest item
        // read without it is plain `string`, which rejects this argument.
        undefined,
      ),
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });
});

describe("required and rest param case", () => {
  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialLastBind(requiredAndRestParams, "hello")).toEqualTypeOf<
      (x: string, ...parts: readonly string[]) => string
    >();
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(
      partialLastBind(requiredAndRestParams, ...$typed<string[]>()),
    ).toEqualTypeOf<(x: string, ...parts: readonly string[]) => string>();
  });

  test("partial args that fit all the required params", () => {
    expectTypeOf(
      partialLastBind(multipleRequiredAndRestParams, 123, "hello"),
    ).toEqualTypeOf<() => string>();
  });

  test("very long partial args", () => {
    expectTypeOf(
      partialLastBind(
        multipleRequiredAndRestParams,
        123,
        ...$typed<NTuple<string, 600>>(),
      ),
    ).toEqualTypeOf<() => string>();
  });
});

describe("optional and rest param case", () => {
  test("should correctly type 1 partial arg", () => {
    // "hello" binds to `parts` only when `y` is passed.
    expectTypeOf(partialLastBind(optionalAndRestParams, "hello")).toEqualTypeOf<
      (x: string, y: number | undefined, ...parts: readonly string[]) => string
    >();
  });

  test("should correctly type a partial arg the rest param can't take", () => {
    expectTypeOf(partialLastBind(optionalAndRestParams, 123)).toEqualTypeOf<
      (x: string) => string
    >();
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(
      partialLastBind(optionalAndRestParams, ...$typed<string[]>()),
    ).toEqualTypeOf<
      (x: string, y: number | undefined, ...parts: readonly string[]) => string
    >();
  });

  test("should accept tuple typed partial arg with prefix", () => {
    expectTypeOf(
      partialLastBind(
        optionalAndRestParams,
        ...$typed<[number, ...string[]]>(),
      ),
    ).toEqualTypeOf<(x: string) => string>();
  });

  test("rest param that accepts the optional param's type", () => {
    // "hello" binds to `parts`, not to the optional `x`.
    expectTypeOf(
      partialLastBind(optionalAndUnknownRestParams, "hello"),
    ).toEqualTypeOf<(x: string | undefined, ...parts: unknown[]) => string>();
  });

  test("partial args that fit the required and optional params", () => {
    expectTypeOf(
      partialLastBind(requiredOptionalAndRestParams, 123, "hello"),
    ).toEqualTypeOf<() => string>();
  });

  test("partial args that only fit the first optional params", () => {
    // 1 can't bind to `z`, that would put "hello" in `isW`.
    expectTypeOf(
      partialLastBind(multipleOptionalAndRestParams, 1, "hello"),
    ).toEqualTypeOf<() => string>();
  });

  test("partial args that fit the params in more than one way", () => {
    // 123 and "hello" bind to `x` and `y` when the bound function is called
    // without arguments, and to `z` and `parts` when it's called with `x` and
    // `y`. A function type assertion only compares the first parameter of a
    // union of parameter lists, so this asserts on the parameters.
    expectTypeOf(
      partialLastBind(ambiguousOptionalAndRestParams, 123, "hello"),
    ).parameters.toEqualTypeOf<[] | [x: number, y: string]>();
  });
});

describe("union of parameter lists", () => {
  test("bound argument fits the longer list", () => {
    expectTypeOf(partialLastBind(unionOfRequiredParams, true)).toEqualTypeOf<
      (y: string) => number
    >();
  });

  test("bound argument fits the shorter list", () => {
    expectTypeOf(partialLastBind(unionOfRequiredParams, 1)).toEqualTypeOf<
      () => number
    >();
  });

  test("bound argument fits an optional parameter", () => {
    expectTypeOf(partialLastBind(unionOfOptionalParams, true)).toEqualTypeOf<
      (z: string) => number
    >();
  });

  test("more bound arguments than the shorter list takes", () => {
    expectTypeOf(
      partialLastBind(unionOfShorterAndLongerParams, 1, "a"),
    ).toEqualTypeOf<() => number>();
  });

  test("drops a list whose optional param can't take the bound argument", () => {
    // Binding 123 to `y` would put "hello" in `isZ`. A function type assertion
    // only compares the first parameter of a union of parameter lists, so this
    // asserts on the parameters.
    expectTypeOf(
      partialLastBind(unionOfOptionalAndRestAndRequiredParams, 123, "hello"),
    ).parameters.toEqualTypeOf<[]>();
  });
});

describe("array typed partial arg in a union of parameter lists", () => {
  // When a list isn't dropped, the bound function takes a union of parameter
  // lists, and a function type assertion only compares their first parameter,
  // so these tests assert on the parameters.

  test("drops a list whose required param can't take its items", () => {
    expectTypeOf(
      partialLastBind(unionOfNumberLastAndArrayParams, ...$typed<string[]>()),
    ).parameters.toEqualTypeOf<string[]>();
  });

  test("keeps a required param its items can take", () => {
    expectTypeOf(
      partialLastBind(
        unionOfStringLastAndNumberHeadParams,
        ...$typed<string[]>(),
      ),
    ).parameters.toEqualTypeOf<
      [...parts: string[], x: string] | [x: number, ...parts: string[]]
    >();
  });

  test("drops a list whose rest param can't take its items", () => {
    expectTypeOf(
      partialLastBind(unionOfNumberRestAndArrayParams, ...$typed<string[]>()),
    ).parameters.toEqualTypeOf<string[]>();
  });

  test("drops a list without a rest param", () => {
    expectTypeOf(
      partialLastBind(unionOfOptionalAndArrayParams, ...$typed<string[]>()),
    ).parameters.toEqualTypeOf<string[]>();
  });
});

describe("inside a generic function", () => {
  describe("generic rest params", () => {
    test("infers the bound function", () => {
      const withGreeting = <Args extends unknown[], Return>(
        fn: (...args: [...args: Args, b: string]) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The test checks the return type that partialLastBind infers, an annotation would replace it.
      ) => partialLastBind(fn, "hello");

      expectTypeOf(
        withGreeting($typed<(a: number, b: string) => string>()),
      ).toEqualTypeOf<(a: number) => string>();
    });

    test("rejects a wrong arg type", () => {
      const withGreeting = <Args extends unknown[], Return>(
        fn: (...args: [...args: Args, b: string]) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The generic function is the case under test; annotating its return type would leave `Args` used only once.
      ) =>
        // @ts-expect-error [ts2345] -- `b` takes a string.
        partialLastBind(fn, 1);

      withGreeting($typed<(a: number, b: string) => string>());
    });
  });

  describe("generic rest item", () => {
    test("infers the bound function", () => {
      const withGreeting = <T, Return>(
        fn: (...args: [...items: T[], b: string]) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The test checks the return type that partialLastBind infers, an annotation would replace it.
      ) => partialLastBind(fn, "hello");

      expectTypeOf(
        withGreeting(
          $typed<(...args: [...items: number[], b: string]) => string>(),
        ),
      ).toEqualTypeOf<(...items: number[]) => string>();
    });

    test("rejects a wrong arg type", () => {
      const withGreeting = <T, Return>(
        fn: (...args: [...items: T[], b: string]) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The generic function is the case under test; annotating its return type would leave `T` used only once.
      ) =>
        // @ts-expect-error [ts2345] -- `b` takes a string.
        partialLastBind(fn, 1);

      withGreeting(
        $typed<(...args: [...items: number[], b: string]) => string>(),
      );
    });
  });
});

describe("known issues!", () => {
  test("does not support readonly rest params", () => {
    expectTypeOf(
      // @ts-expect-error [ts2345]: blocked on https://github.com/microsoft/TypeScript/issues/37193
      partialLastBind(readonlyRestParams),
    ).toEqualTypeOf<
      // @ts-expect-error [ts2344]: blocked on https://github.com/microsoft/TypeScript/issues/37193
      (...parts: readonly string[]) => string
    >();
  });

  test("the bound function can't be annotated inside a generic function", () => {
    // Annotating the return type with the remaining parameters, `Args`, is
    // rejected even though they're exactly what the bound function takes.
    // Leaving the return type inferred works.
    const withGreeting = <Args extends unknown[], Return>(
      fn: (...args: [...args: Args, b: string]) => Return,
      // eslint-disable-next-line unicorn/consistent-function-scoping
    ): ((...args: Args) => Return) =>
      // @ts-expect-error [ts2322] -- The bound function takes exactly `Args`.
      partialLastBind(fn, "hello");

    expectTypeOf(
      withGreeting($typed<(a: number, b: string) => string>()),
    ).toEqualTypeOf<(a: number) => string>();
  });

  test("a tuple typed partial arg's optional items count as passed", () => {
    // Expected: the call is rejected. When the tuple doesn't have its optional
    // `number`, its first string lands in `y`, which only accepts a number.
    //
    // Actual: it compiles.
    expectTypeOf(
      partialLastBind(
        optionalAndRestParams,
        ...$typed<[string, number?, ...string[]]>(),
      ),
    ).toEqualTypeOf<() => string>();
  });

  test("an array typed partial arg in a union keeps a param type its items push aside", () => {
    // When the array isn't empty, the bound function's last argument lands in
    // `parts`, which only accepts strings, but the bound function also accepts
    // a number there.
    const bound = partialLastBind(
      unionOfWideLastAndArrayParams,
      ...$typed<string[]>(),
    );

    expectTypeOf(bound).parameters.not.toEqualTypeOf<
      string[] | [...string[], string]
    >();

    // Actual
    expectTypeOf(bound).parameters.toEqualTypeOf<
      string[] | [...string[], string | number]
    >();
  });
});
