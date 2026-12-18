import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../../../test/$missingPropertyType";
import { $typed } from "../../../test/$typed";
import type { TupleParts } from "./TupleParts";

type Items_10 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

type Items_100 = [
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
  ...Items_10,
];

// More items than TypeScript lets a recursive type walk one at a time!
type Items_1000 = [
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  ...Items_100,
  1,
];

type Entry = [key: string, value: number];

interface NamedEntry extends Entry {
  readonly name: string;
}

interface ReadonlyNamedEntry extends Readonly<Entry> {
  readonly name: string;
}

type OptionalEntry = [key: string, value?: number];

interface NamedOptionalEntry extends OptionalEntry {
  readonly name: string;
}

declare function tupleParts<T>(x: T): TupleParts<T>;

describe("empty tuples (shape 1)", () => {
  test("mutable", () => {
    expectTypeOf(tupleParts($typed<[]>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(tupleParts($typed<readonly []>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });
});

describe("fixed tuples (shape 2)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number, string, boolean, Date]>()),
    ).toEqualTypeOf<{
      required: [number, string, boolean, Date];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number, string, boolean, Date]>()),
    ).toEqualTypeOf<{
      required: [number, string, boolean, Date];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(tupleParts($typed<[number | undefined]>())).toEqualTypeOf<{
      required: [number | undefined];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("longer than the recursion limit", () => {
    expectTypeOf(tupleParts($typed<Items_1000>())).toEqualTypeOf<{
      required: Items_1000;
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly, longer than the recursion limit", () => {
    expectTypeOf(tupleParts($typed<Readonly<Items_1000>>())).toEqualTypeOf<{
      required: Items_1000;
      optional: [];
      item: never;
      suffix: [];
    }>();
  });
});

describe("optional tuples (shape 3)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number?, string?, boolean?, Date?]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean, Date];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number?, string?, boolean?, Date?]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean, Date];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(tupleParts($typed<[(number | undefined)?]>())).toEqualTypeOf<{
      required: [];
      optional: [number | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined creates a different item type", () => {
    expectTypeOf(
      tupleParts(
        $typed<
          [number?, (number | undefined)?, number?, (number | undefined)?]
        >(),
      ),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, number | undefined, number, number | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("optional items longer than the recursion limit", () => {
    expectTypeOf(tupleParts($typed<Partial<Items_1000>>())).toEqualTypeOf<{
      required: [];
      optional: Items_1000;
      item: never;
      suffix: [];
    }>();
  });
});

describe("mixed tuples (shape 4)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number, string, boolean?, Date?]>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean, Date];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number, string, boolean?, Date?]>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean, Date];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(
      tupleParts($typed<[number | undefined, (string | undefined)?]>()),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [string | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("required and optional items longer than the recursion limit", () => {
    expectTypeOf(
      tupleParts($typed<[...Items_100, ...Partial<Items_1000>]>()),
    ).toEqualTypeOf<{
      required: Items_100;
      optional: Items_1000;
      item: never;
      suffix: [];
    }>();
  });
});

describe("arrays (shape 5)", () => {
  test("mutable", () => {
    expectTypeOf(tupleParts($typed<number[]>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(tupleParts($typed<readonly number[]>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(tupleParts($typed<(number | undefined)[]>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number | undefined;
      suffix: [];
    }>();
  });

  test("rest item typed with TypeScript's internal `missing` type", () => {
    // `missing` is indistinguishable from `undefined` in the expected type.
    expectTypeOf(tupleParts($missingPropertyType())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string | undefined;
      suffix: [];
    }>();
  });
});

describe("fixed-prefix array (shape 6)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number, string, boolean, ...Date[]]>()),
    ).toEqualTypeOf<{
      required: [number, string, boolean];
      optional: [];
      item: Date;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number, string, boolean, ...Date[]]>()),
    ).toEqualTypeOf<{
      required: [number, string, boolean];
      optional: [];
      item: Date;
      suffix: [];
    }>();
  });
});

describe("optional-prefix arrays (shape 7)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number?, string?, boolean?, ...Date[]]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean];
      item: Date;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number?, string?, boolean?, ...Date[]]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean];
      item: Date;
      suffix: [];
    }>();
  });

  describe("rest item that accepts the optional items", () => {
    test("same type", () => {
      expectTypeOf(tupleParts($typed<[string?, ...string[]]>())).toEqualTypeOf<{
        required: [];
        optional: [string];
        item: string;
        suffix: [];
      }>();
    });

    test("same type, with undefined", () => {
      expectTypeOf(
        tupleParts(
          $typed<[(string | undefined)?, ...(string | undefined)[]]>(),
        ),
      ).toEqualTypeOf<{
        required: [];
        optional: [string | undefined];
        item: string | undefined;
        suffix: [];
      }>();
    });

    test("wider type", () => {
      expectTypeOf(
        tupleParts($typed<[string?, ...(string | number)[]]>()),
      ).toEqualTypeOf<{
        required: [];
        optional: [string];
        item: string | number;
        suffix: [];
      }>();
    });

    test("with undefined", () => {
      expectTypeOf(
        tupleParts($typed<[string?, ...(string | undefined)[]]>()),
      ).toEqualTypeOf<{
        required: [];
        optional: [string];
        item: string | undefined;
        suffix: [];
      }>();
    });

    test("unknown", () => {
      expectTypeOf(
        tupleParts($typed<[string?, ...unknown[]]>()),
      ).toEqualTypeOf<{
        required: [];
        optional: [string];
        item: unknown;
        suffix: [];
      }>();
    });

    test("any", () => {
      /* eslint-disable @typescript-eslint/no-explicit-any -- Intentional! */
      expectTypeOf(tupleParts($typed<[string?, ...any[]]>())).toEqualTypeOf<{
        required: [];
        optional: [string];
        item: any;
        suffix: [];
      }>();
      /* eslint-enable @typescript-eslint/no-explicit-any */
    });

    test("typescript's internal `missing` type", () => {
      expectTypeOf(
        tupleParts(
          $typed<[string?, ...ReturnType<typeof $missingPropertyType>]>(),
        ),
      ).toEqualTypeOf<{
        required: [];
        optional: [string];
        // `missing` is indistinguishable from `undefined` in the expected type.
        item: string | undefined;
        suffix: [];
      }>();
    });

    test("only the last optional item", () => {
      expectTypeOf(
        tupleParts($typed<["a"?, string?, ...unknown[]]>()),
      ).toEqualTypeOf<{
        required: [];
        optional: ["a", string];
        item: unknown;
        suffix: [];
      }>();
    });
  });
});

describe("mixed-prefix arrays (shape 8)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number, string, boolean?, ...Date[]]>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean];
      item: Date;
      suffix: [];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number, string, boolean?, ...Date[]]>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean];
      item: Date;
      suffix: [];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(
      tupleParts(
        $typed<
          [
            number | undefined,
            (string | undefined)?,
            ...(boolean | undefined)[],
          ]
        >(),
      ),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [string | undefined];
      item: boolean | undefined;
      suffix: [];
    }>();
  });

  test("rest item that accepts the optional item", () => {
    expectTypeOf(
      tupleParts($typed<[number, string?, ...unknown[]]>()),
    ).toEqualTypeOf<{
      required: [number];
      optional: [string];
      item: unknown;
      suffix: [];
    }>();
  });
});

describe("fixed-suffix arrays (shape 9)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[...number[], string, boolean, Date]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [string, boolean, Date];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [...number[], string, boolean, Date]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [string, boolean, Date];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(
      tupleParts($typed<[...(number | undefined)[], string | undefined]>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number | undefined;
      suffix: [string | undefined];
    }>();
  });
});

describe("fixed-elements arrays (shape 10)", () => {
  test("mutable", () => {
    expectTypeOf(
      tupleParts($typed<[number, string, ...boolean[], Date]>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: boolean;
      suffix: [Date];
    }>();
  });

  test("readonly", () => {
    expectTypeOf(
      tupleParts($typed<readonly [number, string, ...boolean[], Date]>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: boolean;
      suffix: [Date];
    }>();
  });

  test("undefined items", () => {
    expectTypeOf(
      tupleParts(
        $typed<
          [number | undefined, ...(boolean | undefined)[], string | undefined]
        >(),
      ),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [];
      item: boolean | undefined;
      suffix: [string | undefined];
    }>();
  });
});

describe("intersections with an array and interfaces that extend one", () => {
  test("tagged array", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<string[], "brand">>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });

  test("readonly tagged array", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<readonly string[], "brand">>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });

  test("interface", () => {
    expectTypeOf(tupleParts($typed<RegExpMatchArray>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });

  test("readonly interface", () => {
    expectTypeOf(tupleParts($typed<TemplateStringsArray>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });
});

describe("intersections with a fixed tuple and interfaces that extend one", () => {
  test("tagged tuple", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<[number, string], "brand">>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly tagged tuple", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<readonly [number, string], "brand">>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("array with a literal length", () => {
    expectTypeOf(tupleParts($typed<number[] & { length: 3 }>())).toEqualTypeOf<{
      required: [number, number, number];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("tagged tuple with an optional item", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<[number, string?], "brand">>()),
    ).toEqualTypeOf<{
      required: [number];
      optional: [string];
      item: never;
      suffix: [];
    }>();
  });

  test("tagged tuple with an optional item that can be undefined", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<[number, (string | undefined)?], "brand">>()),
    ).toEqualTypeOf<{
      required: [number];
      optional: [string | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("array with a union of lengths", () => {
    expectTypeOf(
      tupleParts($typed<number[] & { length: 2 | 3 }>()),
    ).toEqualTypeOf<{
      required: [number, number];
      optional: [number];
      item: never;
      suffix: [];
    }>();
  });

  test("interface", () => {
    expectTypeOf(tupleParts($typed<NamedEntry>())).toEqualTypeOf<{
      required: [string, number];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly interface", () => {
    expectTypeOf(tupleParts($typed<ReadonlyNamedEntry>())).toEqualTypeOf<{
      required: [string, number];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("interface with an optional item", () => {
    expectTypeOf(tupleParts($typed<NamedOptionalEntry>())).toEqualTypeOf<{
      required: [string];
      optional: [number];
      item: never;
      suffix: [];
    }>();
  });

  test("tagged tuple longer than the recursion limit", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<Items_1000, "brand">>()),
    ).toEqualTypeOf<{
      required: Items_1000;
      optional: [];
      item: never;
      suffix: [];
    }>();
  });
});

describe("unions", () => {
  test("union of arrays", () => {
    expectTypeOf(tupleParts($typed<boolean[] | number[]>())).toEqualTypeOf<
      | { required: []; optional: []; item: boolean; suffix: [] }
      | { required: []; optional: []; item: number; suffix: [] }
    >();
  });

  test("mixed unions", () => {
    expectTypeOf(
      tupleParts($typed<boolean[] | [number, string]>()),
    ).toEqualTypeOf<
      | {
          required: [];
          optional: [];
          item: boolean;
          suffix: [];
        }
      | {
          required: [number, string];
          optional: [];
          item: never;
          suffix: [];
        }
    >();
  });

  test("looks like an optional tuple", () => {
    expectTypeOf(tupleParts($typed<[] | [string | undefined]>())).toEqualTypeOf<
      | {
          required: [];
          optional: [];
          item: never;
          suffix: [];
        }
      | {
          required: [string | undefined];
          optional: [];
          item: never;
          suffix: [];
        }
    >();
  });
});

describe("known issues!", () => {
  // TypeScript infers `unknown` for the items of an intersection with an
  // array, except for its first item when it's required, so the other items
  // can only be typed as any of the array's items.
  describe("intersections with an array only read their first item", () => {
    test("prefix", () => {
      const result =
        tupleParts($typed<Tagged<[number, ...string[]], "brand">>());

      expectTypeOf(result).not.toEqualTypeOf<{
        required: [number];
        optional: [];
        item: string;
        suffix: [];
      }>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<{
        required: [number];
        optional: [];
        item: number | string;
        suffix: [];
      }>();
    });

    test("optional prefix", () => {
      const result =
        tupleParts($typed<Tagged<[number, string?, ...boolean[]], "brand">>());

      expectTypeOf(result).not.toEqualTypeOf<{
        required: [number];
        optional: [string];
        item: boolean;
        suffix: [];
      }>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<{
        required: [number];
        optional: [];
        item: number | string | boolean | undefined;
        suffix: [];
      }>();
    });

    test("suffix", () => {
      const result =
        tupleParts($typed<Tagged<[...string[], number], "brand">>());

      expectTypeOf(result).not.toEqualTypeOf<{
        required: [];
        optional: [];
        item: string;
        suffix: [number];
      }>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<{
        required: [];
        optional: [];
        item: string | number;
        suffix: [string | number];
      }>();
    });
  });
});
