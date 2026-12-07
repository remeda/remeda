import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { sortBy } from "./sortBy";
import { swapIndices } from "./swapIndices";

test("array literals are inferred as tuples", () => {
  expectTypeOf(swapIndices([1, "a"], 0, 1)).toEqualTypeOf<[string, number]>();
});

test("tuple with optional items", () => {
  expectTypeOf(swapIndices($typed<[1?, 2?]>(), 0, 1)).toEqualTypeOf<
    (1 | 2)[]
  >();
});

test("as the data of a function with a callback", () => {
  sortBy(swapIndices([] as { a: number }[], 0, 1), (item) => {
    expectTypeOf(item).toEqualTypeOf<{ a: number }>();

    return item.a;
  });
});
