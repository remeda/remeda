import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { unique } from "./unique";

test("array literals are inferred as tuples", () => {
  expectTypeOf(unique([1, 2])).toEqualTypeOf<[number, ...number[]]>();
});

test("tuple with optional items", () => {
  expectTypeOf(unique($typed<[1?, 2?]>())).toEqualTypeOf<(1 | 2)[]>();
});
