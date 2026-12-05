import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { DeferredFunction } from "./DeferredFunction";

declare function tagged<T>(data: T, tag: number): [T, number];
declare function tagged<Tag extends number>(
  tag: Tag,
): DeferredFunction<<T>(data: T) => [T, Tag], Tag>;

// Shaped like `sortBy`: the data-last overload comes first, and its rest
// parameter also accepts the data argument.
declare function withCallbacks<T>(
  ...callbacks: readonly ((data: T) => unknown)[]
): (data: T) => T;
declare function withCallbacks<T>(
  data: T,
  ...callbacks: readonly ((data: T) => unknown)[]
): T;

test("data-first call as the data of a function with callbacks", () => {
  expectTypeOf(
    withCallbacks(tagged("a", 1), (data) => data[0].length),
  ).toEqualTypeOf<[string, number]>();
});

test("never dependency", () => {
  expectTypeOf(tagged($typed<never>())("a")).toEqualTypeOf<[string, never]>();
});
