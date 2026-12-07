import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
import { identity } from "./identity";
import { map } from "./map";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { sortBy } from "./sortBy";

const DATA = [
  { id: 1, color: "red", weight: 2, active: true, date: new Date(2021, 1, 1) },
  {
    id: 2,
    color: "blue",
    weight: 3,
    active: false,
    date: new Date(2021, 1, 2),
  },
  {
    id: 3,
    color: "green",
    weight: 1,
    active: false,
    date: new Date(2021, 1, 3),
  },
  {
    id: 4,
    color: "purple",
    weight: 1,
    active: true,
    date: new Date(2021, 1, 4),
  },
];

describe("dataFirst", () => {
  test("sortProjection", () => {
    const items = [{ a: 1 }, { a: 3 }, { a: 7 }, { a: 2 }] as const;
    const actual = sortBy(items, prop("a"));

    expectTypeOf(actual).toExtend<(typeof items)[number][]>();
  });

  test("sortPair", () => {
    const actual = sortBy(DATA, [(x) => x.active, "desc"]);

    expectTypeOf(actual).toEqualTypeOf<(typeof DATA)[number][]>();
  });
});

describe("dataLast", () => {
  test("sortProjection", () => {
    const items = [{ a: 1 }, { a: 3 }, { a: 7 }, { a: 2 }] as const;
    const actual = pipe(items, sortBy(prop("a")));

    expectTypeOf(actual).toExtend<(typeof items)[number][]>();
  });

  test("sortPair", () => {
    const actual = pipe(
      DATA,
      sortBy([prop("weight"), "asc"], [prop("color"), "desc"]),
    );

    expectTypeOf(actual).toEqualTypeOf<(typeof DATA)[number][]>();
  });
});

test("on empty tuple", () => {
  const result = sortBy([] as [], identity);

  expectTypeOf(result).toEqualTypeOf<[]>();
});

test("on empty readonly tuple", () => {
  const result = sortBy([] as const, identity);

  expectTypeOf(result).toEqualTypeOf<[]>();
});

test("on array", () => {
  const result = sortBy([] as number[], identity);

  expectTypeOf(result).toEqualTypeOf<number[]>();
});

test("on readonly array", () => {
  const result = sortBy([] as readonly number[], identity);

  expectTypeOf(result).toEqualTypeOf<number[]>();
});

test("on tuple", () => {
  const result = sortBy([1, 2, 3] as [1, 2, 3], identity);

  expectTypeOf(result).toEqualTypeOf<[1 | 2 | 3, 1 | 2 | 3, 1 | 2 | 3]>();
});

test("on readonly tuple", () => {
  const result = sortBy([1, 2, 3] as const, identity);

  expectTypeOf(result).toEqualTypeOf<[1 | 2 | 3, 1 | 2 | 3, 1 | 2 | 3]>();
});

test("on tuple with rest tail", () => {
  const result = sortBy([1] as [number, ...number[]], identity);

  expectTypeOf(result).toEqualTypeOf<[number, ...number[]]>();
});

test("on readonly tuple with rest tail", () => {
  const result = sortBy([1] as readonly [number, ...number[]], identity);

  expectTypeOf(result).toEqualTypeOf<[number, ...number[]]>();
});

test("on tuple with rest middle", () => {
  const result = sortBy([3, 2, 1] as [number, ...number[], number], identity);

  expectTypeOf(result).toEqualTypeOf<[number, ...number[], number]>();
});

test("on readonly tuple with rest middle", () => {
  const result = sortBy(
    [3, 2, 1] as readonly [number, ...number[], number],
    identity,
  );

  expectTypeOf(result).toEqualTypeOf<[number, ...number[], number]>();
});

test("on tuple with rest head", () => {
  const result = sortBy([1] as [...number[], number], identity);

  expectTypeOf(result).toEqualTypeOf<[...number[], number]>();
});

test("on readonly tuple with rest head", () => {
  const result = sortBy([1] as readonly [...number[], number], identity);

  expectTypeOf(result).toEqualTypeOf<[...number[], number]>();
});

test("on tuple with optional values", () => {
  const result = sortBy([] as [number?, number?, number?], constant(0));

  expectTypeOf(result).toEqualTypeOf<[number?, number?, number?]>();
});

test("on readonly tuple with optional values", () => {
  const result = sortBy(
    [] as readonly [number?, number?, number?],
    constant(0),
  );

  expectTypeOf(result).toEqualTypeOf<[number?, number?, number?]>();
});

test("on mixed types tuple", () => {
  const result = sortBy(
    [1, "hello", true] as [number, string, boolean],
    identity,
  );

  expectTypeOf(result).toEqualTypeOf<
    [
      boolean | number | string,
      boolean | number | string,
      boolean | number | string,
    ]
  >();
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(sortBy([3, 1, 2], identity())).toEqualTypeOf<
    [number, number, number]
  >();
});

test("callback items of a tuple with optional items", () => {
  sortBy($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});

describe("known issues!", () => {
  test("callback items are unknown when the data is a data-first `map` call", () => {
    // `map`'s data-last overload infers `T` from the call it's in, so it can't
    // use `DeferredFunction`, and TypeScript defers `map(...)` while it types
    // the callback against `sortBy`'s data-last overload.
    sortBy(
      map([] as { a: number }[], (x) => x.a),
      (item) => {
        expectTypeOf(item).not.toEqualTypeOf<number>();

        // Actual
        expectTypeOf(item).toEqualTypeOf<unknown>();

        return 0;
      },
    );
  });
});
