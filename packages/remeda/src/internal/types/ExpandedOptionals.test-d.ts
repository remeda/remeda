import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { ExpandedOptionals } from "./ExpandedOptionals";

declare function expandedOptionals<T extends readonly unknown[]>(
  data: T,
): ExpandedOptionals<T>;

test("empty tuple", () => {
  expectTypeOf(expandedOptionals($typed<[]>())).toEqualTypeOf<[]>();
});

test("array", () => {
  expectTypeOf(expandedOptionals($typed<number[]>())).toEqualTypeOf<number[]>();
});

test("fixed tuple", () => {
  expectTypeOf(expandedOptionals($typed<readonly [1, 2]>())).toEqualTypeOf<
    readonly [1, 2]
  >();
});

test("optional items", () => {
  expectTypeOf(expandedOptionals($typed<[1?, 2?]>())).toEqualTypeOf<
    [] | [1] | [1, 2]
  >();
});

test("required and optional items", () => {
  expectTypeOf(expandedOptionals($typed<[1, 2?, 3?]>())).toEqualTypeOf<
    [1] | [1, 2] | [1, 2, 3]
  >();
});

test("readonly optional items", () => {
  expectTypeOf(expandedOptionals($typed<readonly [1?]>())).toEqualTypeOf<
    [] | [1]
  >();
});

test("optional item that can be undefined", () => {
  expectTypeOf(expandedOptionals($typed<[(1 | undefined)?]>())).toEqualTypeOf<
    [] | [1 | undefined]
  >();
});

test("optional items followed by rest items", () => {
  expectTypeOf(expandedOptionals($typed<[1, 2?, ...string[]]>())).toEqualTypeOf<
    [1] | [1, 2, ...string[]]
  >();
});

test("rest items followed by a suffix", () => {
  expectTypeOf(expandedOptionals($typed<[1, ...string[], 2]>())).toEqualTypeOf<
    [1, ...string[], 2]
  >();
});

test("union of tuples", () => {
  expectTypeOf(expandedOptionals($typed<[1?] | ["a", "b"?]>())).toEqualTypeOf<
    [] | [1] | ["a"] | ["a", "b"]
  >();
});
