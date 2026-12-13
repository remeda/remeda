import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../../../test/$missingPropertyType";
import { $typed } from "../../../test/$typed";
import type { WritableTuple } from "./WritableTuple";

type Entry = [key: string, value: number];

interface NamedEntry extends Entry {
  readonly name: string;
}

interface ReadonlyNamedEntry extends Readonly<Entry> {
  readonly name: string;
}

declare function writableTuple<T extends readonly unknown[]>(
  data: T,
): WritableTuple<T>;

describe("empty tuples (shape 1)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[]>())).toEqualTypeOf<[]>();
  });

  test("readonly", () => {
    expectTypeOf(writableTuple($typed<readonly []>())).toEqualTypeOf<[]>();
  });
});

describe("fixed tuples (shape 2)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[number, string]>())).toEqualTypeOf<
      [number, string]
    >();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number, string]>()),
    ).toEqualTypeOf<[number, string]>();
  });
});

describe("optional tuples (shape 3)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[number?, string?]>())).toEqualTypeOf<
      [number?, string?]
    >();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number?, string?]>()),
    ).toEqualTypeOf<[number?, string?]>();
  });

  test("optional item that can be undefined", () => {
    expectTypeOf(
      writableTuple($typed<[number?, (string | undefined)?]>()),
    ).toEqualTypeOf<[number?, (string | undefined)?]>();
  });
});

describe("mixed tuples (shape 4)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[number, string?]>())).toEqualTypeOf<
      [number, string?]
    >();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number, string?]>()),
    ).toEqualTypeOf<[number, string?]>();
  });

  test("optional item that can be undefined", () => {
    expectTypeOf(
      writableTuple($typed<[number, (string | undefined)?]>()),
    ).toEqualTypeOf<[number, (string | undefined)?]>();
  });
});

describe("arrays (shape 5)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<number[]>())).toEqualTypeOf<number[]>();
  });

  test("readonly", () => {
    expectTypeOf(writableTuple($typed<readonly number[]>())).toEqualTypeOf<
      number[]
    >();
  });

  test("undefined items", () => {
    expectTypeOf(writableTuple($typed<(number | undefined)[]>())).toEqualTypeOf<
      (number | undefined)[]
    >();
  });

  test("rest item typed with TypeScript's internal `missing` type", () => {
    // `missing` is indistinguishable from `undefined` in the expected type.
    expectTypeOf(writableTuple($missingPropertyType())).toEqualTypeOf<
      (string | undefined)[]
    >();
  });
});

describe("fixed-prefix arrays (shape 6)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[number, ...string[]]>())).toEqualTypeOf<
      [number, ...string[]]
    >();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number, ...string[]]>()),
    ).toEqualTypeOf<[number, ...string[]]>();
  });
});

describe("optional-prefix arrays (shape 7)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[number?, ...string[]]>())).toEqualTypeOf<
      [number?, ...string[]]
    >();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number?, ...string[]]>()),
    ).toEqualTypeOf<[number?, ...string[]]>();
  });
});

describe("mixed-prefix arrays (shape 8)", () => {
  test("mutable", () => {
    expectTypeOf(
      writableTuple($typed<[number, string?, ...boolean[]]>()),
    ).toEqualTypeOf<[number, string?, ...boolean[]]>();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number, string?, ...boolean[]]>()),
    ).toEqualTypeOf<[number, string?, ...boolean[]]>();
  });
});

describe("fixed-suffix arrays (shape 9)", () => {
  test("mutable", () => {
    expectTypeOf(writableTuple($typed<[...string[], number]>())).toEqualTypeOf<
      [...string[], number]
    >();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [...string[], number]>()),
    ).toEqualTypeOf<[...string[], number]>();
  });
});

describe("fixed-elements arrays (shape 10)", () => {
  test("mutable", () => {
    expectTypeOf(
      writableTuple($typed<[number, ...string[], boolean]>()),
    ).toEqualTypeOf<[number, ...string[], boolean]>();
  });

  test("readonly", () => {
    expectTypeOf(
      writableTuple($typed<readonly [number, ...string[], boolean]>()),
    ).toEqualTypeOf<[number, ...string[], boolean]>();
  });
});

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- An unresolved type parameter is what's under test, so nothing infers it.
test("items of a type parameter", <T>() => {
  expectTypeOf(writableTuple($typed<readonly [T, ...T[]]>())).toEqualTypeOf<
    [T, ...T[]]
  >();
});

describe("intersections with an array and interfaces that extend one", () => {
  test("tagged array", () => {
    expectTypeOf(
      writableTuple($typed<Tagged<string[], "brand">>()),
    ).toEqualTypeOf<string[]>();
  });

  test("readonly tagged array", () => {
    expectTypeOf(
      writableTuple($typed<Tagged<readonly string[], "brand">>()),
    ).toEqualTypeOf<string[]>();
  });

  test("interface", () => {
    expectTypeOf(writableTuple($typed<RegExpMatchArray>())).toEqualTypeOf<
      string[]
    >();
  });

  test("readonly interface", () => {
    expectTypeOf(writableTuple($typed<TemplateStringsArray>())).toEqualTypeOf<
      string[]
    >();
  });
});

describe("intersections with a fixed tuple and interfaces that extend one", () => {
  test("tagged tuple", () => {
    expectTypeOf(
      writableTuple($typed<Tagged<[number, string], "brand">>()),
    ).toEqualTypeOf<[number, string]>();
  });

  test("readonly tagged tuple", () => {
    expectTypeOf(
      writableTuple($typed<Tagged<readonly [number, string], "brand">>()),
    ).toEqualTypeOf<[number, string]>();
  });

  test("tagged tuple with an optional item", () => {
    expectTypeOf(
      writableTuple($typed<Tagged<[number, string?], "brand">>()),
    ).toEqualTypeOf<[number, string?]>();
  });

  test("array with a literal length", () => {
    expectTypeOf(
      writableTuple($typed<number[] & { length: 2 }>()),
    ).toEqualTypeOf<[number, number]>();
  });

  test("array with a union of lengths", () => {
    expectTypeOf(
      writableTuple($typed<number[] & { length: 1 | 2 }>()),
    ).toEqualTypeOf<[number, number?]>();
  });

  test("interface", () => {
    expectTypeOf(writableTuple($typed<NamedEntry>())).toEqualTypeOf<
      [string, number]
    >();
  });

  test("readonly interface", () => {
    expectTypeOf(writableTuple($typed<ReadonlyNamedEntry>())).toEqualTypeOf<
      [string, number]
    >();
  });
});

describe("unions", () => {
  test("union of arrays", () => {
    expectTypeOf(
      writableTuple($typed<readonly boolean[] | readonly number[]>()),
    ).toEqualTypeOf<boolean[] | number[]>();
  });

  test("union of an array and a tuple", () => {
    expectTypeOf(
      writableTuple($typed<readonly boolean[] | readonly [number, string]>()),
    ).toEqualTypeOf<boolean[] | [number, string]>();
  });

  test("looks like an optional tuple", () => {
    expectTypeOf(
      writableTuple($typed<readonly [] | readonly [string | undefined]>()),
    ).toEqualTypeOf<[] | [string | undefined]>();
  });
});

describe("known issues!", () => {
  // TypeScript infers `unknown` for the items of an intersection with an
  // array, except for its first item when it's required, so `TupleParts` can
  // only type the other items as any of the array's items. TypeScript compares
  // tuples for identicalness by their fixed items and the union of all their
  // items, so `toEqualTypeOf` can't tell these results from the desired ones,
  // but `toExtend` can.
  describe("intersections with an array only read their first item", () => {
    test("prefix", () => {
      const result =
        writableTuple($typed<Tagged<[number, ...string[]], "brand">>());

      expectTypeOf(result).not.toExtend<[number, ...string[]]>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<[number, ...(number | string)[]]>();
    });

    test("suffix", () => {
      const result =
        writableTuple($typed<Tagged<[...string[], number], "brand">>());

      expectTypeOf(result).not.toExtend<[...string[], number]>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<
        [...(string | number)[], string | number]
      >();
    });
  });
});
