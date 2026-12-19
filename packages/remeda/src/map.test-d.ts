import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { add } from "./add";
import { constant } from "./constant";
import { first } from "./first";
import { identity } from "./identity";
import { map } from "./map";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";

test("number array", () => {
  const result = map([1, 2, 3] as number[], add(1));

  expectTypeOf(result).toEqualTypeOf<number[]>();
});

test("readonly number array", () => {
  const result = map([1, 2, 3] as readonly number[], add(1));

  expectTypeOf(result).toEqualTypeOf<number[]>();
});

test("number 3-tuple", () => {
  const result = map([1, 2, 3] as [number, number, number], add(1));

  expectTypeOf(result).toEqualTypeOf<[number, number, number]>();
});

test("readonly number 3-tuple", () => {
  const result = map([1, 2, 3] as readonly [number, number, number], add(1));

  expectTypeOf(result).toEqualTypeOf<[number, number, number]>();
});

test("named number 3-tuple", () => {
  const result = map(
    [1, 2, 3] as [item1: number, item2: number, item3: number],
    add(1),
  );

  // There's no way to test this, but notice that the names are copied to the
  // output here...
  expectTypeOf(result).toEqualTypeOf<
    [item1: number, item2: number, item3: number]
  >();
});

test("mixed type tuple", () => {
  expectTypeOf(
    map([1, "2", true] as [number, string, boolean], constant(1)),
  ).toEqualTypeOf<[1, 1, 1]>();
});

test("readonly mixed type tuple", () => {
  expectTypeOf(
    map([1, "2", true] as readonly [number, string, boolean], constant(1)),
  ).toEqualTypeOf<[1, 1, 1]>();
});

test("nonempty (tail) number array", () => {
  const result = map([1, 2, 3] as [number, ...number[]], add(1));

  expectTypeOf(result).toEqualTypeOf<[number, ...number[]]>();
});

test("nonempty (tail) readonly number array", () => {
  const result = map([1, 2, 3] as readonly [number, ...number[]], add(1));

  expectTypeOf(result).toEqualTypeOf<[number, ...number[]]>();
});

test("nonempty (head) number array", () => {
  const result = map([1, 2, 3] as [...number[], number], add(1));

  expectTypeOf(result).toEqualTypeOf<[...number[], number]>();
});

test("nonempty readonly (head) number array", () => {
  const result = map([1, 2, 3] as readonly [...number[], number], add(1));

  expectTypeOf(result).toEqualTypeOf<[...number[], number]>();
});

test("empty tuple", () => {
  expectTypeOf(map([], add(1))).toEqualTypeOf<[]>();
});

test("all-optional tuple", () => {
  expectTypeOf(map([] as [a?: number, b?: number], identity())).toEqualTypeOf<
    [a?: number, b?: number]
  >();
});

describe("indexed", () => {
  test("number array", () => {
    const result = map([1, 2, 3] as number[], (x, index) => x + index);

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("readonly number array", () => {
    const result = map([1, 2, 3] as readonly number[], (x, index) => x + index);

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("number 3-tuple", () => {
    const result = map(
      [1, 2, 3] as [number, number, number],
      (x, index) => x + index,
    );

    expectTypeOf(result).toEqualTypeOf<[number, number, number]>();
  });

  test("readonly number 3-tuple", () => {
    const result = map(
      [1, 2, 3] as readonly [number, number, number],
      (x, index) => x + index,
    );

    expectTypeOf(result).toEqualTypeOf<[number, number, number]>();
  });

  test("named number 3-tuple", () => {
    const result = map(
      [1, 2, 3] as [item1: number, item2: number, item3: number],
      (x, index) => x + index,
    );

    // There's no way to test this, but notice that the names are copied to the
    // output here...
    expectTypeOf(result).toEqualTypeOf<
      [item1: number, item2: number, item3: number]
    >();
  });

  test("mixed type tuple", () => {
    const result = map(
      [1, "2", true] as [number, string, boolean],
      (_, index) => index,
    );

    expectTypeOf(result).toEqualTypeOf<[number, number, number]>();
  });

  test("readonly mixed type tuple", () => {
    const result = map(
      [1, "2", true] as readonly [number, string, boolean],
      (_, index) => index,
    );

    expectTypeOf(result).toEqualTypeOf<[number, number, number]>();
  });

  test("nonempty (tail) number array", () => {
    const result = map(
      [1, 2, 3] as [number, ...number[]],
      (x, index) => x + index,
    );

    expectTypeOf(result).toEqualTypeOf<[number, ...number[]]>();
  });

  test("nonempty (tail) readonly number array", () => {
    const result = map(
      [1, 2, 3] as readonly [number, ...number[]],
      (x, index) => x + index,
    );

    expectTypeOf(result).toEqualTypeOf<[number, ...number[]]>();
  });

  test("nonempty (head) number array", () => {
    const result = map(
      [1, 2, 3] as [...number[], number],
      (x, index) => x + index,
    );

    expectTypeOf(result).toEqualTypeOf<[...number[], number]>();
  });

  test("nonempty readonly (head) number array", () => {
    const result = map(
      [1, 2, 3] as readonly [...number[], number],
      (x, index) => x + index,
    );

    expectTypeOf(result).toEqualTypeOf<[...number[], number]>();
  });
});

// @see https://github.com/remeda/remeda/issues/1364
describe("limited type inference through `NoInfer` (#1364)", () => {
  test("data-first returns a plain array", () => {
    expectTypeOf(map([] as NoInfer<number[]>, identity())).toEqualTypeOf<
      number[]
    >();
  });

  test("works with readonly arrays", () => {
    expectTypeOf(
      map([] as NoInfer<readonly number[]>, identity()),
    ).toEqualTypeOf<number[]>();
  });

  test("result flows into a downstream TupleInferringArray constraint", () => {
    const mapped = map([] as NoInfer<number[]>, identity());

    expectTypeOf(sortBy(mapped, identity())).toEqualTypeOf<number[]>();
  });

  test("data-last in a pipe flows into sortBy", () => {
    expectTypeOf(
      pipe([] as NoInfer<number[]>, map(identity()), sortBy(identity())),
    ).toEqualTypeOf<number[]>();
  });
});

describe("callback data param", () => {
  test("complete in data-first", () => {
    map([1, 2, 3] as const, (_value, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<readonly [1, 2, 3]>();

      return 0;
    });
  });

  test("lazily reconstructed in data-last", () => {
    pipe(
      [1, 2, 3] as const,
      map((_value, _index, data) => {
        expectTypeOf(data).toEqualTypeOf<readonly [1, 2?, 3?]>();

        return 0;
      }),
    );
  });
});

test("compiles inside a generic wrapper", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the callback's `data` has to resolve to a non-empty array of it. The callback inside the wrapper is what's under test, we pass `data` on because an unresolved type can still be assignable to the wrapper's return type.
  const firstItems = <T>(data: readonly T[]): T[] =>
    pipe(
      data,
      map((_value, _index, prefix) => first(prefix)),
    );

  expectTypeOf(firstItems([1, 2, 3])).toEqualTypeOf<number[]>();
});

test("callback items of a tuple with optional items", () => {
  map($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});
