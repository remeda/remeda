/* eslint-disable unicorn/consistent-function-scoping --
 * Our "generics" tests can only be constructed via generic function wrappers,
 * and each wrapper is a fixture of the one test that uses it.
 */

import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { isStrictEqual } from "./isStrictEqual";
import { pipe } from "./pipe";
import { splitWhen } from "./splitWhen";

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(
      splitWhen([] as number[] | string[], isStrictEqual(0)),
    ).toEqualTypeOf<[number[], number[]] | [string[], string[]]>();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as number[] | string[], splitWhen(isStrictEqual(0))),
    ).toEqualTypeOf<[number[], number[]] | [string[], string[]]>();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(splitWhen([1, "a"], (item) => item === "a")).toEqualTypeOf<
    [[], [number, string]] | [[number], [string]] | [[number, string], []]
  >();
});

test("compiles inside a generic wrapper", () => {
  // While the item is still a type parameter the result has to resolve to
  // arrays of it. The call inside the wrapper is what's under test.
  const splitAtFirst = <T>(
    data: readonly [T, ...T[]],
    predicate: (item: T) => boolean,
  ): [T[], T[]] => splitWhen(data, predicate);

  expectTypeOf(splitAtFirst([1, 2, 3], (item) => item > 1)).toEqualTypeOf<
    [number[], number[]]
  >();
});

test("callback items of a tuple with optional items", () => {
  splitWhen($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

describe("known issues!", () => {
  test("the callback can't read a property only some inline objects have", () => {
    // An inline array is inferred as a tuple, which skips the normalization
    // TypeScript applies to array literals, so the items keep the shapes they
    // were written with. Declaring the array first, or calling the function
    // in a `pipe`, normalizes it.
    // @ts-expect-error [ts2339] -- The call is valid, `b` is `undefined` on the items that don't have it.
    splitWhen([{ a: 1 }, { a: 2, b: "x" }], ({ b }) => b === undefined);
  });
});
