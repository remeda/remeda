import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { uniqueWith } from "./uniqueWith";

test("array literals are inferred as tuples", () => {
  expectTypeOf(uniqueWith([1, 2], (a, b) => a === b)).toEqualTypeOf<
    [number, ...number[]]
  >();
});

test("callback items of a tuple with optional items", () => {
  uniqueWith($typed<[1?, 2?]>(), (item, other) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();
    expectTypeOf(other).toEqualTypeOf<1 | 2>();

    return true;
  });
});
