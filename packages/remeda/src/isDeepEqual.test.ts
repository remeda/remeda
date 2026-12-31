/// <reference lib="esnext.temporal" />

import { runInNewContext } from "node:vm";
import { describe, expect, test } from "vitest";
import { isDeepEqual } from "./isDeepEqual";
import { pipe } from "./pipe";

describe("scalars", () => {
  test("equal numbers", () => {
    expect(isDeepEqual(1, 1)).toBe(true);
  });

  test("not equal numbers", () => {
    expect(isDeepEqual(1, 2)).toBe(false);
  });

  test("number and array are not equal", () => {
    expect(isDeepEqual(1 as unknown, [])).toBe(false);
  });

  test("0 and null are not equal", () => {
    expect(isDeepEqual(0 as unknown, null)).toBe(false);
  });

  test("equal strings", () => {
    expect(isDeepEqual("a", "a")).toBe(true);
  });

  test("not equal strings", () => {
    expect(isDeepEqual("a", "b")).toBe(false);
  });

  test("empty string and null are not equal", () => {
    expect(isDeepEqual("" as unknown, null)).toBe(false);
  });

  test("null is equal to null", () => {
    expect(isDeepEqual(null, null)).toBe(true);
  });

  test("equal booleans (true)", () => {
    expect(isDeepEqual(true, true)).toBe(true);
  });

  test("equal booleans (false)", () => {
    expect(isDeepEqual(false, false)).toBe(true);
  });

  test("not equal booleans", () => {
    expect(isDeepEqual(true, false)).toBe(false);
  });

  test("1 and true are not equal", () => {
    expect(isDeepEqual(1 as unknown, true)).toBe(false);
  });

  test("0 and false are not equal", () => {
    expect(isDeepEqual(0 as unknown, false)).toBe(false);
  });

  test("naN and NaN are equal", () => {
    expect(isDeepEqual(NaN, NaN)).toBe(true);
  });

  test("0 and -0 are equal", () => {
    expect(isDeepEqual(0, -0)).toBe(true);
  });

  test("infinity and Infinity are equal", () => {
    expect(isDeepEqual(Infinity, Infinity)).toBe(true);
  });

  test("infinity and -Infinity are not equal", () => {
    expect(isDeepEqual(Infinity, -Infinity)).toBe(false);
  });
});

describe("objects", () => {
  test("empty objects are equal", () => {
    expect(isDeepEqual({}, {})).toBe(true);
  });

  test('equal objects (same properties "order")', () => {
    expect(isDeepEqual({ a: 1, b: "2" }, { a: 1, b: "2" })).toBe(true);
  });

  test('equal objects (different properties "order")', () => {
    expect(isDeepEqual({ a: 1, b: "2" }, { b: "2", a: 1 })).toBe(true);
  });

  test("not equal objects (extra property)", () => {
    expect(isDeepEqual({ a: 1, b: "2" }, { a: 1, b: "2", c: [] })).toBe(false);
  });

  test("not equal objects (different properties) #1", () => {
    expect(
      isDeepEqual({ a: 1, b: "2", c: 3 } as unknown, { a: 1, b: "2", d: 3 }),
    ).toBe(false);
  });

  test("not equal objects (different properties) #2", () => {
    expect(
      isDeepEqual({ a: 1, b: "2", c: 3 } as unknown, { a: 1, b: "2", d: 3 }),
    ).toBe(false);
  });

  test("equal objects (same sub-properties)", () => {
    expect(isDeepEqual({ a: [{ b: "c" }] }, { a: [{ b: "c" }] })).toBe(true);
  });

  test("not equal objects (different sub-property value)", () => {
    expect(isDeepEqual({ a: [{ b: "c" }] }, { a: [{ b: "d" }] })).toBe(false);
  });

  test("not equal objects (different sub-property)", () => {
    expect(
      isDeepEqual({ a: [{ b: "c" }] } as unknown, { a: [{ c: "c" }] }),
    ).toBe(false);
  });

  test("empty array and empty object are not equal", () => {
    expect(isDeepEqual({}, [])).toBe(false);
  });

  test("object with extra undefined properties are not equal #1", () => {
    expect(isDeepEqual({}, { foo: undefined })).toBe(false);
  });

  test("object with extra undefined properties are not equal #2", () => {
    expect(isDeepEqual({ foo: undefined } as unknown, {})).toBe(false);
  });

  test("object with extra undefined properties are not equal #3", () => {
    expect(isDeepEqual({ foo: undefined } as unknown, { bar: undefined })).toBe(
      false,
    );
  });

  test("nulls are equal", () => {
    expect(isDeepEqual(null, null)).toBe(true);
  });

  test("null and undefined are not equal", () => {
    expect(isDeepEqual(null as unknown, undefined)).toBe(false);
  });

  test("null and empty object are not equal", () => {
    expect(isDeepEqual(null as unknown, {})).toBe(false);
  });

  test("undefined and empty object are not equal", () => {
    expect(isDeepEqual(undefined as unknown, {})).toBe(false);
  });
});

describe("sets", () => {
  test("two empty sets should be equal", () => {
    expect(isDeepEqual(new Set(), new Set())).toBe(true);
  });

  test("two sets of the same lenght should not be equal", () => {
    expect(isDeepEqual(new Set([1]), new Set([1, 2]))).toBe(false);
  });

  test("two sets of with different primitive content should not be equal", () => {
    expect(isDeepEqual(new Set([1, 2, 4]), new Set([1, 2, 3]))).toBe(false);
  });

  test("two sets of with the same primitive content should equal", () => {
    expect(
      isDeepEqual(new Set([{ a: 1 }, { b: 3 }]), new Set([{ b: 3 }, { a: 1 }])),
    ).toBe(true);
  });

  test("two sets with duplicated non primitive content should not be equal", () => {
    expect(
      isDeepEqual(
        new Set([{ a: 1 }, { b: 3 }, { a: 1 }]),
        new Set([{ b: 3 }, { a: 1 }, { b: 3 }]),
      ),
    ).toBe(false);
  });

  test("two sets of Maps with the same values should be equal", () => {
    expect(
      isDeepEqual(
        new Set([new Map([["a", 123]]), new Map([["b", 456]])]),
        new Set([new Map([["b", 456]]), new Map([["a", 123]])]),
      ),
    ).toBe(true);
  });

  test("two sets with more than two items that are all equal should be equal", () => {
    expect(
      isDeepEqual(
        new Set([{ a: 1 }, { b: 3 }, { c: 4 }, { a: 1 }]),
        new Set([{ b: 3 }, { c: 4 }, { a: 1 }, { a: 1 }]),
      ),
    ).toBe(true);
  });
});

describe("arrays", () => {
  test("two empty arrays are equal", () => {
    expect(isDeepEqual([], [])).toBe(true);
  });

  test("equal arrays", () => {
    expect(isDeepEqual([1, 2, 3], [1, 2, 3])).toBe(true);
  });

  test("not equal arrays (different item)", () => {
    expect(isDeepEqual([1, 2, 3], [1, 2, 4])).toBe(false);
  });

  test("not equal arrays (different length)", () => {
    expect(isDeepEqual([1, 2, 3], [1, 2])).toBe(false);
  });

  test("equal arrays of objects", () => {
    expect(
      isDeepEqual([{ a: "a" }, { b: "b" }], [{ a: "a" }, { b: "b" }]),
    ).toBe(true);
  });

  test("not equal arrays of objects", () => {
    expect(
      isDeepEqual([{ a: "a" }, { b: "b" }], [{ a: "a" }, { b: "c" }]),
    ).toBe(false);
  });

  test("pseudo array and equivalent array are not equal", () => {
    expect(isDeepEqual({ "0": 0, "1": 1, length: 2 }, [0, 1])).toBe(false);
  });
});

describe("maps", () => {
  test("works on shallow equal maps", () => {
    expect(isDeepEqual(new Map([["a", 1]]), new Map([["a", 1]]))).toBe(true);
  });

  test("two empty Maps should be equal", () => {
    expect(isDeepEqual(new Map(), new Map())).toBe(true);
  });

  test("two Maps with different size should not be equal", () => {
    expect(isDeepEqual(new Map(), new Map([["a", 1]]))).toBe(false);
  });

  test("two Maps with different keys shoud not be equal", () => {
    expect(
      isDeepEqual(
        new Map([
          ["a", 1],
          ["c", 2],
        ]),
        new Map([
          ["a", 1],
          ["b", 2],
        ]),
      ),
    ).toBe(false);
  });

  test("two maps with the same keys but with different values should not be equal", () => {
    expect(
      isDeepEqual(
        new Map([
          ["a", 1],
          ["b", 3],
          ["c", 2],
        ]),
        new Map([
          ["a", 1],
          ["b", 2],
          ["c", 2],
        ]),
      ),
    ).toBe(false);
  });

  test("two Maps with the same non primitives data should be equal", () => {
    expect(
      isDeepEqual(
        new Map([
          ["a", { a: [1, 2, 3] }],
          ["b", { a: [3] }],
          ["c", { b: [4] }],
        ]),
        new Map([
          ["a", { a: [1, 2, 3] }],
          ["b", { a: [3] }],
          ["c", { b: [4] }],
        ]),
      ),
    ).toBe(true);
  });
});

describe("dates", () => {
  test("equal date objects", () => {
    expect(
      isDeepEqual(
        new Date("2017-06-16T21:36:48.362Z"),
        new Date("2017-06-16T21:36:48.362Z"),
      ),
    ).toBe(true);
  });

  test("not equal date objects", () => {
    expect(
      isDeepEqual(
        new Date("2017-06-16T21:36:48.362Z"),
        new Date("2017-01-01T00:00:00.000Z"),
      ),
    ).toBe(false);
  });

  test("date and string are not equal", () => {
    expect(
      isDeepEqual(
        new Date("2017-06-16T21:36:48.362Z") as unknown,
        "2017-06-16T21:36:48.362Z",
      ),
    ).toBe(false);
  });

  test("date and object are not equal", () => {
    expect(
      isDeepEqual(new Date("2017-06-16T21:36:48.362Z") as unknown, {}),
    ).toBe(false);
  });
});

describe("regular expressions", () => {
  test("equal RegExp objects", () => {
    expect(isDeepEqual(/foo/u, /foo/u)).toBe(true);
  });

  test("not equal RegExp objects (different pattern)", () => {
    expect(isDeepEqual(/foo/u, /bar/u)).toBe(false);
  });

  test("not equal RegExp objects (different flags)", () => {
    expect(isDeepEqual(/foo/u, /foo/iu)).toBe(false);
  });

  test("regExp and string are not equal", () => {
    expect(isDeepEqual(/foo/u as unknown, "foo")).toBe(false);
  });

  test("regExp and object are not equal", () => {
    expect(isDeepEqual(/foo/u as unknown, {})).toBe(false);
  });
});

describe("built-ins", () => {
  // TODO [>2]: Remove this skipIf once we drop support for Node 24.
  describe.skipIf(!("Temporal" in globalThis))("temporal", () => {
    test.each([
      ["Instant", "2020-01-01T00:00:00Z", "2020-01-01T00:00:00.000000001Z"],
      [
        "ZonedDateTime",
        "2020-01-01T00:00[UTC]",
        "2020-01-01T00:00[Europe/London]",
      ],
      ["PlainDateTime", "2020-01-01T10:00:00", "2020-01-01T10:00:01"],
      ["PlainDate", "2020-01-01", "2020-01-01[u-ca=hebrew]"],
      ["PlainTime", "10:00:00", "10:00:01"],
      ["PlainYearMonth", "2020-01", "2020-02"],
      ["PlainMonthDay", "01-01", "01-02"],
      // These last the same, but they are different durations.
      ["Duration", "PT1H", "PT60M"],
    ] as const)("%s", (type, value, different) => {
      const temporalType = Temporal[type];

      expect(
        isDeepEqual(temporalType.from(value), temporalType.from(value)),
      ).toBe(true);
      expect(
        isDeepEqual(temporalType.from(value), temporalType.from(different)),
      ).toBe(false);
    });
  });

  test.each<[type: string, create: (value: string) => unknown]>([
    ["URL", (hash) => new URL(`https://remedajs.com/docs#${hash}`)],
    ["URLSearchParams", (a) => new URLSearchParams({ a })],
    ["Headers", (accept) => new Headers({ accept })],
    [
      "FormData",
      (entry) => {
        const data = new FormData();
        data.set("key", entry);
        return data;
      },
    ],
    ["Intl.Locale", (region) => new Intl.Locale("en", { region })],
    ["error message", (message) => new Error(message)],
    [
      "error name",
      (name) =>
        Object.defineProperty(new Error("hello"), "name", { value: name }),
    ],
    ["error properties", (code) => Object.assign(new Error("hello"), { code })],
    ["DOMException", (name) => new DOMException("hello", name)],
    ["Uint8Array", (text) => new TextEncoder().encode(text)],
    ["boxed number", (text) => new Object(text.codePointAt(0))],
    ["boxed boolean", (text) => new Object(text === "US")],
    ["boxed bigint", (text) => new Object(BigInt(text.codePointAt(0)!))],
  ])("%s", (_type, create) => {
    expect(isDeepEqual(create("US"), create("US"))).toBe(true);
    expect(isDeepEqual(create("US"), create("GB"))).toBe(false);
  });

  // Node doesn't have a DOM. Like the built-ins, nothing is a key.
  describe("class instances that only differ in their `toJSON`", () => {
    test.each([
      "DOMMatrix",
      "DOMPoint",
      "DOMQuad",
      "DOMRect",
      "DOMRectReadOnly",
    ])("are not equal when tagged %s", (tag) => {
      const [data, other] = createTaggedPair(tag);

      expect(isDeepEqual(data, data)).toBe(true);
      expect(isDeepEqual(data, other)).toBe(false);
    });

    test.each([
      "Foo",
      "IntlXLocale",
      "Temporal.",
      "TemporalXInstant",
      "Temporal.a b",
      "url",
      "URLx",
      "xURL",
    ])("are equal when tagged %s", (tag) => {
      const [data, other] = createTaggedPair(tag);

      expect(isDeepEqual(data, other)).toBe(true);
    });
  });

  test("invalid dates are equal", () => {
    expect(isDeepEqual(new Date(NaN), new Date(NaN))).toBe(true);
  });

  test("typed arrays with NaN are equal", () => {
    expect(isDeepEqual(Float64Array.of(NaN), Float64Array.of(NaN))).toBe(true);
  });

  test("typed arrays of different lengths", () => {
    expect(isDeepEqual(new Uint8Array(1), new Uint8Array(2))).toBe(false);
  });

  test.each([0, 1, 2])("typed arrays that differ at index %i", (index) => {
    const data = new Uint8Array(3);
    data[index] = 1;

    expect(isDeepEqual(data, new Uint8Array(3))).toBe(false);
  });

  test("properties added to typed arrays are ignored", () => {
    expect(
      isDeepEqual(
        Object.assign(new Uint8Array(1), { a: 1 }),
        Object.assign(new Uint8Array(1), { a: 2 }),
      ),
    ).toBe(true);
  });

  test.each([
    ["regular expressions", "[/a/, /a/, /b/]"],
    ["dates", "[new Date(0), new Date(0), new Date(1)]"],
  ])("%s from another realm (e.g., an iframe)", (_type, code) => {
    const [data, same, other] = runInNewContext(code) as readonly unknown[];

    expect(isDeepEqual(data, same)).toBe(true);
    expect(isDeepEqual(data, other)).toBe(false);
  });

  test("typed arrays that can't be read in another realm", () => {
    const [data, other] = runInNewContext(
      "const data = Uint8Array.of(1); [data, new Proxy(data, {})]",
    ) as readonly unknown[];

    expect(isDeepEqual(data, other)).toBe(true);
    expect(isDeepEqual(other, data)).toBe(true);
  });

  test("error causes are compared only when they are enumerable", () => {
    expect(
      isDeepEqual(
        new Error("hello", { cause: 1 }),
        new Error("hello", { cause: 2 }),
      ),
    ).toBe(true);
    expect(
      isDeepEqual(
        Object.defineProperty(new Error("hello"), "cause", {
          value: 1,
          enumerable: true,
        }),
        Object.defineProperty(new Error("hello"), "cause", {
          value: 2,
          enumerable: true,
        }),
      ),
    ).toBe(false);
  });

  test.each<[type: string, create: () => readonly [unknown, unknown]]>([
    [
      "errors",
      () => [new Error("hello"), Object.create(Error.prototype) as unknown],
    ],
    [
      "tagged class instances",
      () => {
        class Point {
          public readonly x = 1;
        }

        return [
          Object.defineProperty(new Point(), Symbol.toStringTag, {
            value: "URL",
          }),
          new Point(),
        ];
      },
    ],
  ])("%s of different types that share a prototype", (_type, create) => {
    const [data, other] = create();

    expect(isDeepEqual(data, other)).toBe(true);
    expect(isDeepEqual(other, data)).toBe(true);
  });

  // Values that can't be read are compared by their keys.
  test.each([
    [
      "proxied URLs",
      (): unknown => new Proxy(new URL("https://remedajs.com/docs"), {}),
    ],
    ["blobs", (): unknown => new Blob(["hello"])],
  ])("%s are equal", (_type, create) => {
    expect(isDeepEqual(create(), create())).toBe(true);
  });

  test("class instances are compared by their properties", () => {
    class Point {
      public constructor(public readonly x: number) {}
    }

    expect(isDeepEqual(new Point(1), new Point(1))).toBe(true);
    expect(isDeepEqual(new Point(1), new Point(2))).toBe(false);
  });

  // e.g., the `FormData` of the `form-data` package.
  test.each(["FormData", "URL"])(
    "class instances tagged %s are compared by their properties",
    (tag) => {
      class Tagged {
        public readonly [Symbol.toStringTag] = tag;

        public constructor(public readonly value: number) {}
      }

      expect(isDeepEqual(new Tagged(1), new Tagged(1))).toBe(true);
      expect(isDeepEqual(new Tagged(1), new Tagged(2))).toBe(false);
    },
  );

  // In Bun, the JSON of `URLSearchParams` ignores the order of its entries.
  test("the order of search params matters", () => {
    class SearchParams {
      readonly #search: string;

      public readonly [Symbol.toStringTag] = "URLSearchParams";

      public constructor(search: string) {
        this.#search = search;
      }

      public toString(): string {
        return this.#search;
      }

      public toJSON(): unknown {
        return this.#search.length;
      }
    }

    expect(isDeepEqual(new SearchParams("a&b"), new SearchParams("b&a"))).toBe(
      false,
    );
  });

  test("regular expressions with a custom tag", () => {
    class Tagged extends RegExp {
      public readonly [Symbol.toStringTag] = "Object";
    }

    expect(isDeepEqual(new Tagged("a"), new Tagged("a"))).toBe(true);
    expect(isDeepEqual(new Tagged("a"), new Tagged("b"))).toBe(false);
  });

  test("stack overflows while reading a value are thrown", () => {
    class Recursive {
      public readonly [Symbol.toStringTag] = "URL";

      public toJSON(): unknown {
        // Wrapped so that engines with tail calls (e.g., Safari) overflow too.
        return [this.toJSON()];
      }
    }

    expect(() => isDeepEqual(new Recursive(), new Recursive())).toThrow(
      RangeError,
    );
  });
});

describe("functions", () => {
  test("same function is equal", () => {
    expect(isDeepEqual(func1, func1)).toBe(true);
  });

  test("different functions are not equal", () => {
    expect(isDeepEqual(func1, func2)).toBe(false);
  });
});

describe("sample objects", () => {
  test("big object", () => {
    expect(
      isDeepEqual(
        {
          prop1: "value1",
          prop2: "value2",
          prop3: "value3",
          prop4: {
            subProp1: "sub value1",
            subProp2: {
              subSubProp1: "sub sub value1",
              subSubProp2: [1, 2, { prop2: 1, prop: 2 }, 4, 5],
            },
          },
          prop5: 1000,
          prop6: new Date(2016, 2, 10),
        },
        {
          prop5: 1000,
          prop3: "value3",
          prop1: "value1",
          prop2: "value2",
          prop6: new Date("2016/03/10"),
          prop4: {
            subProp2: {
              subSubProp1: "sub sub value1",
              subSubProp2: [1, 2, { prop2: 1, prop: 2 }, 4, 5],
            },
            subProp1: "sub value1",
          },
        },
      ),
    ).toBe(true);
  });
});

/* v8 ignore next 3 -- We only need the function pointer, we never call it! */
function func1(): void {
  throw new Error("This function should never be called!");
}

/* v8 ignore next 3 -- We only need the function pointer, we never call it! */
function func2(): void {
  throw new Error("This function should never be called!");
}

describe("null-prototype objects", () => {
  test("are equal to equivalent plain objects", () => {
    const data = { a: 1, b: "2" };
    const nullProtoObject = withNullPrototype(data);

    expect(isDeepEqual(nullProtoObject, data)).toBe(true);
    expect(isDeepEqual(data, nullProtoObject)).toBe(true);
  });

  test("are equal to equivalent null-prototype objects", () => {
    const data = { a: 1, b: "2" };

    expect(isDeepEqual(withNullPrototype(data), withNullPrototype(data))).toBe(
      true,
    );
  });

  test("are compared recursively", () => {
    const nullProtoObject = withNullPrototype({
      nested: withNullPrototype({ a: 1 }),
    });

    expect(isDeepEqual(nullProtoObject, { nested: { a: 1 } })).toBe(true);
  });

  test("compare property values against plain objects", () => {
    const data = { a: 1 };
    const nullProtoObject = withNullPrototype({ a: 2 });

    expect(isDeepEqual(data, nullProtoObject)).toBe(false);
    expect(isDeepEqual(nullProtoObject, data)).toBe(false);
  });

  test("compare property values between null-prototype objects", () => {
    expect(
      isDeepEqual(withNullPrototype({ a: 1 }), withNullPrototype({ a: 2 })),
    ).toBe(false);
  });

  test("work in data-last form", () => {
    const data = { a: 1 };
    const nullProtoObject = withNullPrototype(data);

    expect(pipe(data, isDeepEqual(nullProtoObject))).toBe(true);
  });

  test("objects with different non-null prototypes are not equal", () => {
    class TestObject {
      public readonly a = 1;
    }

    expect(isDeepEqual(new TestObject(), { a: 1 })).toBe(false);
  });
});

function withNullPrototype<T extends object>(data: T): T {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- we rely on the type of Object.create which isn't typed.
  return Object.assign(Object.create(null), data);
}

function createTaggedPair(tag: string): readonly [unknown, unknown] {
  class Tagged {
    readonly #value: number;
    public readonly [Symbol.toStringTag] = tag;

    public constructor(value: number) {
      this.#value = value;
    }

    public toJSON(): unknown {
      return { value: this.#value };
    }
  }

  return [new Tagged(1), new Tagged(2)];
}
