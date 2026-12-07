import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import { pipe } from "../../pipe";
import type { DeferredFunction } from "./DeferredFunction";

declare function tagged<T>(data: T, tag: number): [T, number];
// The callbacks test only calls the data-first overload, but this one makes
// TypeScript defer every `tagged(...)` call unless `DeferredFunction` hides its
// returned function.
declare function tagged<Tag extends number>(
  tag: Tag,
): DeferredFunction<<T>(data: T) => [T, Tag], Tag>;

// Shaped like `sortBy`: the data-last overload is never chosen, but it's tried
// first and its rest parameter accepts the data argument too, so the callback
// is typed against it before it's ruled out.
declare function withCallbacks<T>(
  ...callbacks: readonly ((data: T) => unknown)[]
): (data: T) => T;
declare function withCallbacks<T>(
  data: T,
  ...callbacks: readonly ((data: T) => unknown)[]
): T;

test("data-first call as the data of a function with callbacks", () => {
  withCallbacks(tagged("a", 1), (data) => {
    expectTypeOf(data).toEqualTypeOf<[string, number]>();
  });
});

test("never dependency", () => {
  expectTypeOf(pipe("a", tagged($typed<never>()))).toEqualTypeOf<
    [string, never]
  >();
});
