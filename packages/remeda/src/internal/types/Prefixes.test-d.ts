import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { Prefixes } from "./Prefixes";

declare function prefixes<T extends readonly unknown[]>(data: T): Prefixes<T>;

test("empty tuple", () => {
  expectTypeOf(prefixes($typed<[]>())).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(prefixes($typed<[1, 2, 3]>())).toEqualTypeOf<
    [] | [1] | [1, 2] | [1, 2, 3]
  >();
});

test("optional tuple", () => {
  expectTypeOf(prefixes($typed<[string?, number?]>())).toEqualTypeOf<
    [] | [string] | [string, number]
  >();
});

test("mixed tuple", () => {
  expectTypeOf(prefixes($typed<[string, number?]>())).toEqualTypeOf<
    [] | [string] | [string, number]
  >();
});

test("array", () => {
  expectTypeOf(prefixes($typed<number[]>())).toEqualTypeOf<number[]>();
});

test("fixed-prefix array", () => {
  expectTypeOf(prefixes($typed<[string, ...number[]]>())).toEqualTypeOf<
    [] | [string, ...number[]]
  >();
});

test("non-empty array", () => {
  expectTypeOf(prefixes($typed<[number, ...number[]]>())).toEqualTypeOf<
    number[]
  >();
});

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- An unresolved type parameter is what's under test, so nothing infers it.
test("non-empty array of a type parameter", <T>() => {
  expectTypeOf(prefixes($typed<[T, ...T[]]>())).toEqualTypeOf<T[]>();
});

test("fixed-prefix array with a readonly version of the rest item", () => {
  expectTypeOf(
    prefixes($typed<[{ readonly a: number }, ...{ a: number }[]]>()),
  ).toEqualTypeOf<[] | [{ readonly a: number }, ...{ a: number }[]]>();
});

test("optional-prefix array", () => {
  expectTypeOf(prefixes($typed<[number?, ...boolean[]]>())).toEqualTypeOf<
    [] | [number, ...boolean[]]
  >();
});

test("mixed-prefix array", () => {
  expectTypeOf(
    prefixes($typed<[string, number?, ...boolean[]]>()),
  ).toEqualTypeOf<[] | [string] | [string, number, ...boolean[]]>();
});

test("fixed-suffix array", () => {
  expectTypeOf(prefixes($typed<[...number[], string]>())).toEqualTypeOf<
    number[] | [...number[], string]
  >();
});

test("fixed-suffix array with several suffix items", () => {
  expectTypeOf(
    prefixes($typed<[...number[], string, boolean]>()),
  ).toEqualTypeOf<
    number[] | [...number[], string] | [...number[], string, boolean]
  >();
});

test("fixed-suffix array with a suffix item that is also a rest item", () => {
  expectTypeOf(prefixes($typed<[...number[], 1]>())).toEqualTypeOf<number[]>();
});

test("non-empty array with a fixed suffix", () => {
  expectTypeOf(prefixes($typed<[number, ...number[], string]>())).toEqualTypeOf<
    number[] | [number, ...number[], string]
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(
    prefixes($typed<[string, ...number[], boolean, Date]>()),
  ).toEqualTypeOf<
    | []
    | [string, ...number[]]
    | [string, ...number[], boolean]
    | [string, ...number[], boolean, Date]
  >();
});

test("readonly tuple", () => {
  expectTypeOf(prefixes($typed<readonly [1, 2]>())).toEqualTypeOf<
    [] | [1] | [1, 2]
  >();
});

test("union of tuples", () => {
  expectTypeOf(prefixes($typed<[1, 2] | [3]>())).toEqualTypeOf<
    [] | [1] | [1, 2] | [3]
  >();
});

test("long tuple", () => {
  expectTypeOf(prefixes($typed<NTuple<string, 100>>()).length).toEqualTypeOf<
    IntRangeInclusive<0, 100>
  >();
});
