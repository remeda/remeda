import { describe, expectTypeOf, test } from "vitest";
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
    [[] | [number] | [number, string], [number, string] | [string] | []]
  >();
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
