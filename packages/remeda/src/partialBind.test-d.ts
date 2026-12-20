/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types --
 * See the known issue below, regarding issue
 * https://github.com/microsoft/TypeScript/issues/37193 which breaks type
 * inference on readonly rest params.
 */

import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../test/$missingPropertyType";
import { $typed } from "../test/$typed";
import type { NTuple } from "./internal/types/NTuple";
import { partialBind } from "./partialBind";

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

declare function restAndRequiredParams(
  ...args: [...parts: string[], x: number]
): string;

declare function restAndMultipleRequiredParams(
  ...args: [...parts: string[], x: string, y: number]
): string;

declare function ambiguousRestAndRequiredParams(
  ...args: [...parts: string[], x: number | string, y: number]
): string;

declare function unionOfRequiredParams(
  ...args: [x: number] | [y: string, isZ: boolean]
): number;

declare function unionOfOptionalParams(
  ...args: [x?: number, y?: number] | [z?: string, isW?: boolean]
): number;

declare function unionOfShorterAndLongerParams(
  ...args: [x: string] | [x: string, y: number | undefined]
): number;

declare function unionOfRestAndRequiredAndRequiredParams(
  ...args:
    | [...parts: string[], x: string, y: number]
    | [x: string, y: number, isZ: boolean]
): number;

declare function unionOfNumberHeadAndArrayParams(
  ...args: [x: number, ...parts: string[]] | string[]
): number;

declare function unionOfNumberRestAndArrayParams(
  ...args: [x: string, ...parts: number[]] | string[]
): number;

declare function unionOfLeadingNumberRestAndArrayParams(
  ...args: [...parts: number[], x: string] | string[]
): number;

declare function unionOfOptionalAndNumberRestAndArrayParams(
  ...args: [x?: string, ...parts: number[]] | string[]
): number;

declare function unionOfOptionalAndArrayParams(
  ...args: [x?: string] | string[]
): number;

declare function unionOfWideHeadAndArrayParams(
  ...args: [x: string | number, ...parts: string[]] | string[]
): number;

declare function readonlyRestParams(...parts: readonly string[]): string;

declare function missingRestParams(
  ...parts: ReturnType<typeof $missingPropertyType>
): number;

describe("simple case (all required, no rest params)", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(requiredParams)).toEqualTypeOf<
      (x: number, y: number, z: number | string) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(requiredParams, 1)).toEqualTypeOf<
      (y: number, z: number | string) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(partialBind(requiredParams, 1, 2, "a")).toEqualTypeOf<
      () => string
    >();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(requiredParams, "a");
  });

  test("should not accept too many args", () => {
    // @ts-expect-error [ts2345] - too many args
    partialBind(requiredParams, 1, 2, 3, 4);
  });

  test("should not accept array typed partial", () => {
    // @ts-expect-error [ts2345] - don't know how many args are bound
    partialBind(requiredParams, ...$typed<number[]>());
  });

  test("should not accept tuple typed partial with suffix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(requiredParams, ...$typed<[...number[], string]>());
  });
});

describe("optional params", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(optionalParams)).toEqualTypeOf<
      (x: string, y?: number, isZ?: boolean) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(optionalParams, "hello")).toEqualTypeOf<
      (y?: number, isZ?: boolean) => string
    >();
  });

  test("should correctly type 2 partial args", () => {
    expectTypeOf(partialBind(optionalParams, "hello", undefined)).toEqualTypeOf<
      (isZ?: boolean) => string
    >();
  });

  test("should correctly type all partial args", () => {
    expectTypeOf(
      partialBind(optionalParams, "hello", undefined, false),
    ).toEqualTypeOf<() => string>();
  });
});

describe("simple rest param case", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(restParams)).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(restParams, "hello")).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should not accept wrong arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(restParams, 1);
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(partialBind(restParams, ...$typed<string[]>())).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("should accept tuple typed partial arg with prefix", () => {
    expectTypeOf(
      partialBind(restParams, ...$typed<[string, ...string[]]>()),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should accept tuple typed partial arg with prefix and suffix", () => {
    expectTypeOf(
      partialBind(restParams, ...$typed<[string, ...string[], string]>()),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should not accept tuple typed partial arg with incorrect prefix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(restParams, ...$typed<[number?, ...string[]]>());
  });

  test("should not accept tuple typed partial arg with incorrect suffix", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(restParams, ...$typed<[...string[], number]>());
  });
});

describe("typescript's internal `missing` type", () => {
  test("rest param typed", () => {
    expectTypeOf(
      partialBind(missingRestParams, ...$missingPropertyType()),
      // `missing` is indistinguishable from `undefined` in the expected type.
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });

  test("bound argument", () => {
    expectTypeOf(
      partialBind(
        missingRestParams,
        // The item's `missing` part is what accepts `undefined`: a rest item
        // read without it is plain `string`, which rejects this argument.
        undefined,
      ),
    ).toEqualTypeOf<(...parts: readonly (string | undefined)[]) => number>();
  });
});

describe("required and rest param case", () => {
  test("array typed partial arg keeps the required param", () => {
    expectTypeOf(
      partialBind(requiredAndRestParams, ...$typed<string[]>()),
    ).toEqualTypeOf<(x: string, ...parts: readonly string[]) => string>();
  });
});

describe("optional and rest param case", () => {
  test("should correctly type 0 partial args", () => {
    expectTypeOf(partialBind(optionalAndRestParams)).toEqualTypeOf<
      (x: string, y?: number, ...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(optionalAndRestParams, "hello")).toEqualTypeOf<
      (y?: number, ...parts: readonly string[]) => string
    >();
  });

  test("should correctly type 2 partial args", () => {
    expectTypeOf(
      partialBind(optionalAndRestParams, "hello", undefined),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should correctly type 3 partial args", () => {
    expectTypeOf(
      partialBind(optionalAndRestParams, "hello", undefined, "world"),
    ).toEqualTypeOf<(...parts: readonly string[]) => string>();
  });

  test("should not accept wrong required arg type", () => {
    // @ts-expect-error [ts2345] - wrong arg type
    partialBind(optionalAndRestParams, 1);
  });

  test("should not accept wrong optional arg type", () => {
    // @ts-expect-error [ts2345] - "world" binds to the optional `y`, not to the rest param.
    partialBind(optionalAndRestParams, "hello", "world");
  });

  test("should not accept wrong rest arg type", () => {
    // @ts-expect-error [ts2345] - wrong rest arg type
    partialBind(optionalAndRestParams, "hello", 123, 1);
  });

  test("should not accept incorrect tuple typed partial arg", () => {
    // @ts-expect-error [ts2345] - doesn't match optional
    partialBind(optionalAndRestParams, ...$typed<string[]>());
  });

  describe("rest param that accepts the optional param's type", () => {
    test("should correctly type 1 partial arg", () => {
      expectTypeOf(
        partialBind(optionalAndUnknownRestParams, "hello"),
      ).toEqualTypeOf<(...parts: unknown[]) => string>();
    });

    test("should not accept wrong optional arg type", () => {
      // @ts-expect-error [ts2345] - 123 binds to the optional `x`, not to the rest param.
      partialBind(optionalAndUnknownRestParams, 123);
    });
  });
});

describe("rest and required param case", () => {
  test("should correctly type 1 partial arg", () => {
    expectTypeOf(partialBind(restAndRequiredParams, "hello")).toEqualTypeOf<
      (...args: [...parts: string[], x: number]) => string
    >();
  });

  test("should correctly type a partial arg the rest param can't take", () => {
    expectTypeOf(partialBind(restAndRequiredParams, 123)).toEqualTypeOf<
      () => string
    >();
  });

  test("should accept tuple typed partial arg", () => {
    expectTypeOf(
      partialBind(restAndRequiredParams, ...$typed<string[]>()),
    ).toEqualTypeOf<(...args: [...parts: string[], x: number]) => string>();
  });

  test("should accept tuple typed partial arg with suffix", () => {
    expectTypeOf(
      partialBind(restAndRequiredParams, ...$typed<[...string[], number]>()),
    ).toEqualTypeOf<() => string>();
  });

  test("partial args that fit all the required params", () => {
    expectTypeOf(
      partialBind(restAndMultipleRequiredParams, "hello", 123),
    ).toEqualTypeOf<() => string>();
  });

  test("very long partial args", () => {
    expectTypeOf(
      partialBind(
        restAndMultipleRequiredParams,
        ...$typed<[...NTuple<string, 600>, number]>(),
      ),
    ).toEqualTypeOf<() => string>();
  });

  test("partial args that fit the params in more than one way", () => {
    // "hello" and 123 bind to `x` and `y` when the bound function is called
    // without arguments, and to `parts` and `x` when it's called with `y`. A
    // function type assertion only compares the first parameter of a union of
    // parameter lists, so this asserts on the parameters.
    expectTypeOf(
      partialBind(ambiguousRestAndRequiredParams, "hello", 123),
    ).parameters.toEqualTypeOf<[] | [y: number]>();
  });
});

describe("union of parameter lists", () => {
  test("bound argument fits the longer list", () => {
    expectTypeOf(partialBind(unionOfRequiredParams, "a")).toEqualTypeOf<
      (isZ: boolean) => number
    >();
  });

  test("bound argument fits the shorter list", () => {
    expectTypeOf(partialBind(unionOfRequiredParams, 1)).toEqualTypeOf<
      () => number
    >();
  });

  test("bound argument fits an optional parameter", () => {
    expectTypeOf(partialBind(unionOfOptionalParams, "a")).toEqualTypeOf<
      (isW?: boolean) => number
    >();
  });

  test("more bound arguments than the shorter list takes", () => {
    expectTypeOf(
      partialBind(unionOfShorterAndLongerParams, "a", undefined),
    ).toEqualTypeOf<() => number>();
  });

  test("bound arguments fit all the required params after a rest param", () => {
    // A function type assertion only compares the first parameter of a union of
    // parameter lists, so this asserts on the parameters.
    expectTypeOf(
      partialBind(unionOfRestAndRequiredAndRequiredParams, "a", 1),
    ).parameters.toEqualTypeOf<[] | [isZ: boolean]>();
  });
});

describe("array typed partial arg in a union of parameter lists", () => {
  // When a list isn't dropped, the bound function takes a union of parameter
  // lists, and a function type assertion only compares their first parameter,
  // so these tests assert on the parameters.

  test("drops a list whose required param can't take its items", () => {
    expectTypeOf(
      partialBind(unionOfNumberHeadAndArrayParams, ...$typed<string[]>()),
    ).parameters.toEqualTypeOf<string[]>();
  });

  test("drops a list whose rest param can't take its items", () => {
    expectTypeOf(
      partialBind(unionOfNumberRestAndArrayParams, ...$typed<string[]>()),
    ).parameters.toEqualTypeOf<string[]>();
  });

  test("drops a list whose leading rest param can't take its items", () => {
    expectTypeOf(
      partialBind(
        unionOfLeadingNumberRestAndArrayParams,
        ...$typed<string[]>(),
      ),
    ).parameters.toEqualTypeOf<string[]>();
  });

  test("drops a list whose rest param after an optional param can't take its items", () => {
    expectTypeOf(
      partialBind(
        unionOfOptionalAndNumberRestAndArrayParams,
        ...$typed<string[]>(),
      ),
    ).parameters.toEqualTypeOf<string[]>();
  });

  test("drops a list without a rest param", () => {
    expectTypeOf(
      partialBind(unionOfOptionalAndArrayParams, ...$typed<string[]>()),
    ).parameters.toEqualTypeOf<string[]>();
  });
});

describe("inside a generic function", () => {
  describe("generic rest params", () => {
    test("infers the bound function", () => {
      const withGreeting = <Args extends unknown[], Return>(
        fn: (a: string, ...args: Args) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The test checks the return type that partialBind infers, an annotation would replace it.
      ) => partialBind(fn, "hello");

      expectTypeOf(
        withGreeting($typed<(a: string, b: number) => string>()),
      ).toEqualTypeOf<(b: number) => string>();
    });

    test("rejects a wrong arg type", () => {
      const withGreeting = <Args extends unknown[], Return>(
        fn: (a: string, ...args: Args) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The generic function is the case under test; annotating its return type would leave `Args` used only once.
      ) =>
        // @ts-expect-error [ts2345] -- `a` takes a string.
        partialBind(fn, 1);

      withGreeting($typed<(a: string, b: number) => string>());
    });
  });

  describe("generic rest item", () => {
    test("infers the bound function", () => {
      const withGreeting = <T, Return>(
        fn: (a: string, ...items: T[]) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The test checks the return type that partialBind infers, an annotation would replace it.
      ) => partialBind(fn, "hello");

      expectTypeOf(
        withGreeting($typed<(a: string, ...items: number[]) => string>()),
      ).toEqualTypeOf<(...items: number[]) => string>();
    });

    test("rejects a wrong arg type", () => {
      const withGreeting = <T, Return>(
        fn: (a: string, ...items: T[]) => Return,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- The generic function is the case under test; annotating its return type would leave `T` used only once.
      ) =>
        // @ts-expect-error [ts2345] -- `a` takes a string.
        partialBind(fn, 1);

      withGreeting($typed<(a: string, ...items: number[]) => string>());
    });
  });
});

describe("known issues!", () => {
  test("does not support readonly rest params", () => {
    expectTypeOf(
      // @ts-expect-error [ts2345]: blocked on https://github.com/microsoft/TypeScript/issues/37193
      partialBind(readonlyRestParams),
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
      fn: (a: string, ...args: Args) => Return,
      // eslint-disable-next-line unicorn/consistent-function-scoping
    ): ((...args: Args) => Return) =>
      // @ts-expect-error [ts2322] -- The bound function takes exactly `Args`.
      partialBind(fn, "hello");

    expectTypeOf(
      withGreeting($typed<(a: string, b: number) => string>()),
    ).toEqualTypeOf<(b: number) => string>();
  });

  test("a tuple typed partial arg's optional items count as passed", () => {
    // When the tuple doesn't have its optional `number`, the bound function's
    // first argument takes the place of `y` and has to be a number, but the
    // bound function only accepts strings.
    const bound = partialBind(
      optionalAndRestParams,
      ...$typed<[string, number?, ...string[]]>(),
    );

    expectTypeOf(bound).not.toEqualTypeOf<() => string>();

    // Actual
    expectTypeOf(bound).toEqualTypeOf<
      (...parts: readonly string[]) => string
    >();
  });

  test("does not support an array typed partial arg for an optional param", () => {
    // Calling the function directly with the array works, and so does wrapping
    // it: `(...rest: unknown[]) => fn(...data, ...rest)`.
    // @ts-expect-error [ts2345] -- Both `x` and `parts` accept strings.
    partialBind(optionalAndUnknownRestParams, ...$typed<string[]>());
  });

  test("an array typed partial arg in a union keeps a param type its items push aside", () => {
    // When the array isn't empty, the bound function's first argument lands in
    // `parts`, which only accepts strings, but the bound function also accepts
    // a number there.
    const bound = partialBind(
      unionOfWideHeadAndArrayParams,
      ...$typed<string[]>(),
    );

    expectTypeOf(bound).parameters.not.toEqualTypeOf<
      string[] | [string, ...string[]]
    >();

    // Actual
    expectTypeOf(bound).parameters.toEqualTypeOf<
      string[] | [string | number, ...string[]]
    >();
  });
});
