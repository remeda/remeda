import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { swapIndices } from "./swapIndices";

test("array literals are inferred as tuples", () => {
  expectTypeOf(swapIndices([1, "a"], 0, 1)).toEqualTypeOf<[string, number]>();
});

test("tuple with optional items", () => {
  expectTypeOf(swapIndices($typed<[1?, 2?]>(), 0, 1)).toEqualTypeOf<
    (1 | 2)[]
  >();
});
