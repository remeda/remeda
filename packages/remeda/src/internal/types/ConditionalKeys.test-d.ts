import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { ConditionalKeys } from "./ConditionalKeys";

declare const SYMBOL: unique symbol;

declare function conditionalKeys<T, Condition>(
  data: T,
  condition: Condition,
): ConditionalKeys<T, Condition>;

test("matching and non-matching values", () => {
  expectTypeOf(
    conditionalKeys($typed<{ a: 1; b: "x"; c: Date }>(), $typed<PropertyKey>()),
  ).toEqualTypeOf<"a" | "b">();
});

test("union values must match as a whole", () => {
  expectTypeOf(
    conditionalKeys(
      $typed<{ a: "x" | 1; b: "x" | Date }>(),
      $typed<PropertyKey>(),
    ),
  ).toEqualTypeOf<"a">();
});

test("optional props", () => {
  expectTypeOf(
    conditionalKeys(
      $typed<{ a?: 1; b?: Date }>(),
      $typed<PropertyKey | undefined>(),
    ),
  ).toEqualTypeOf<"a">();
});

test("never values only match never and the top types", () => {
  expectTypeOf(
    conditionalKeys($typed<{ a: never; b: 1 }>(), $typed<PropertyKey>()),
  ).toEqualTypeOf<"b">();
  expectTypeOf(
    conditionalKeys($typed<{ a: never; b: 1 }>(), $typed<unknown>()),
  ).toEqualTypeOf<"a" | "b">();
});

test("symbol keys", () => {
  expectTypeOf(
    conditionalKeys($typed<{ [SYMBOL]: 1; a: Date }>(), $typed<PropertyKey>()),
  ).toEqualTypeOf<typeof SYMBOL>();
});

test("matching index signature", () => {
  expectTypeOf(
    conditionalKeys($typed<Record<string, number>>(), $typed<PropertyKey>()),
  ).toEqualTypeOf<number | string>();
});

test("declared keys next to a non-matching index signature", () => {
  expectTypeOf(
    conditionalKeys(
      $typed<{ [key: string]: Date | string; a: "x"; b: Date }>(),
      $typed<PropertyKey>(),
    ),
  ).toEqualTypeOf<"a">();
});

test("any", () => {
  expectTypeOf(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Explicitly testing `any`
    conditionalKeys($typed<any>(), $typed<PropertyKey>()),
  ).toEqualTypeOf<PropertyKey>();
});

test("never", () => {
  expectTypeOf(
    conditionalKeys($typed<never>(), $typed<PropertyKey>()),
  ).toBeNever();
});
