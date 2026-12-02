import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { HasRequiredKeys } from "./HasRequiredKeys";

declare function hasRequiredKeys<T extends object>(data: T): HasRequiredKeys<T>;

test("required key", () => {
  expectTypeOf(hasRequiredKeys($typed<{ a: 1 }>())).toEqualTypeOf<true>();
});

test("required key accepting undefined", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ a: 1 | undefined }>()),
  ).toEqualTypeOf<true>();
});

test("optional keys only", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ a?: 1; b?: 2 }>()),
  ).toEqualTypeOf<false>();
});

test("readonly required key", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ readonly a: 1 }>()),
  ).toEqualTypeOf<true>();
});

test("empty object", () => {
  expectTypeOf(hasRequiredKeys({})).toEqualTypeOf<false>();
});

test("index signature only", () => {
  expectTypeOf(
    hasRequiredKeys($typed<Record<string, 1>>()),
  ).toEqualTypeOf<false>();
});

test("index signature with an optional key", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ [key: string]: 1; a?: 1 }>()),
  ).toEqualTypeOf<false>();
});

test("index signature with a required key", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ [key: string]: 1; a: 1 }>()),
  ).toEqualTypeOf<true>();
});

test("template literal index signature", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ [key: `x${string}`]: 1; y?: 2 }>()),
  ).toEqualTypeOf<false>();
});

test("intersection", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ a?: 1 } & { b: 2 }>()),
  ).toEqualTypeOf<true>();
});

test("union with a required key in one member", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ a: 1 } | { b?: 2 }>()),
  ).toEqualTypeOf<true>();
});

test("union of optional-only members", () => {
  expectTypeOf(
    hasRequiredKeys($typed<{ a?: 1 } | { b?: 2 }>()),
  ).toEqualTypeOf<false>();
});

test("tuple with a required element", () => {
  expectTypeOf(hasRequiredKeys($typed<[1, 2?]>())).toEqualTypeOf<true>();
});

test("tuple with optional elements only", () => {
  expectTypeOf(hasRequiredKeys($typed<[1?, 2?]>())).toEqualTypeOf<false>();
});

test("array", () => {
  expectTypeOf(hasRequiredKeys($typed<string[]>())).toEqualTypeOf<false>();
});

test("class instance", () => {
  expectTypeOf(hasRequiredKeys(new Date())).toEqualTypeOf<true>();
});
