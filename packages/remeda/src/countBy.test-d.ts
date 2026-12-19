import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { countBy } from "./countBy";
import { identity } from "./identity";
import { pipe } from "./pipe";

describe("dataFirst", () => {
  test("countBy", () => {
    const data = ["a", "b", "c", "B", "A", "a"];
    const result = countBy(data, (x) => x.toLowerCase());

    expectTypeOf(result).toEqualTypeOf<Record<string, number>>();
  });
});

describe("dataLast", () => {
  test("countBy", () => {
    const data = ["a", "b", "c", "B", "A", "a"];
    const result = pipe(
      data,
      countBy((x) => x.toLowerCase()),
    );

    expectTypeOf(result).toEqualTypeOf<Record<string, number>>();
  });
});

test("callback function type", () => {
  const data = [1, 2, 3];
  countBy(data, (x) => {
    expectTypeOf(x).toEqualTypeOf<number>();

    return x;
  });
});

test("literal unions", () => {
  const data = [] as ("cat" | "dog")[];
  const result = countBy(data, (x) => x);

  expectTypeOf(result).toEqualTypeOf<Partial<Record<"cat" | "dog", number>>>();
});

describe("union of arrays", () => {
  test("data-first", () => {
    expectTypeOf(countBy([] as number[] | string[], identity())).toEqualTypeOf<
      Record<number | string, number>
    >();
  });

  test("data-last", () => {
    expectTypeOf(
      pipe([] as number[] | string[], countBy(identity())),
    ).toEqualTypeOf<Record<number | string, number>>();
  });
});

test("inline array of differently-shaped objects", () => {
  countBy([{ a: 1 }, { a: 2, b: "x" }], ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return a;
  });
});

test("callback items of a tuple with optional items", () => {
  countBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return "a";
  });
});
