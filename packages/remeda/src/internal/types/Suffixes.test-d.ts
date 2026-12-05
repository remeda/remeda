import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { IntRangeInclusive } from "./IntRangeInclusive";
import type { NTuple } from "./NTuple";
import type { Suffixes } from "./Suffixes";

declare function suffixes<T extends readonly unknown[]>(data: T): Suffixes<T>;

test("empty tuple", () => {
  expectTypeOf(suffixes($typed<[]>())).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(suffixes($typed<[1, 2, 3]>())).toEqualTypeOf<
    [1, 2, 3] | [2, 3] | [3] | []
  >();
});

test("optional tuple", () => {
  expectTypeOf(suffixes($typed<[string?, number?]>())).toEqualTypeOf<
    [string, number?] | [number] | []
  >();
});

test("mixed tuple", () => {
  expectTypeOf(suffixes($typed<[string, number?]>())).toEqualTypeOf<
    [string, number?] | [number] | []
  >();
});

test("array", () => {
  expectTypeOf(suffixes($typed<number[]>())).toEqualTypeOf<number[]>();
});

test("fixed-prefix array", () => {
  expectTypeOf(suffixes($typed<[string, ...number[]]>())).toEqualTypeOf<
    [string, ...number[]] | number[]
  >();
});

test("fixed-prefix array with a prefix item that is also a rest item", () => {
  expectTypeOf(suffixes($typed<[1, ...number[]]>())).toEqualTypeOf<number[]>();
});

test("optional-prefix array", () => {
  expectTypeOf(suffixes($typed<[number?, ...boolean[]]>())).toEqualTypeOf<
    [number, ...boolean[]] | boolean[]
  >();
});

test("mixed-prefix array", () => {
  expectTypeOf(
    suffixes($typed<[string, number?, ...boolean[]]>()),
  ).toEqualTypeOf<
    [string, number?, ...boolean[]] | [number, ...boolean[]] | boolean[]
  >();
});

test("fixed-suffix array", () => {
  expectTypeOf(suffixes($typed<[...number[], string]>())).toEqualTypeOf<
    [...number[], string] | []
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(
    suffixes($typed<[string, ...number[], boolean, 1]>()),
  ).toEqualTypeOf<
    [string, ...number[], boolean, 1] | [...number[], boolean, 1] | [1] | []
  >();
});

test("readonly tuple", () => {
  expectTypeOf(suffixes($typed<readonly [1, 2]>())).toEqualTypeOf<
    [1, 2] | [2] | []
  >();
});

test("union of tuples", () => {
  expectTypeOf(suffixes($typed<[1, 2] | [3]>())).toEqualTypeOf<
    [1, 2] | [2] | [3] | []
  >();
});

test("long tuple", () => {
  expectTypeOf(suffixes($typed<NTuple<string, 100>>()).length).toEqualTypeOf<
    IntRangeInclusive<0, 100>
  >();
});
