import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { filter } from "./filter";
import { hasSubObject } from "./hasSubObject";
import { isNot } from "./isNot";
import { pipe } from "./pipe";

describe("data-first", () => {
  test("returns boolean", () => {
    expectTypeOf(hasSubObject({ a: 2 }, { a: 1 })).toEqualTypeOf<boolean>();
  });

  test("doesn't require sub-object to have all keys", () => {
    // ok
    hasSubObject({ a: 1, b: 2 }, { b: 2 });
  });

  test("doesn't allow sub-object to have distinct keys from super-object", () => {
    // @ts-expect-error [ts2322] - non-matching key
    hasSubObject({ b: 2 }, { a: 1 });

    // @ts-expect-error [ts2322] - non-matching key
    hasSubObject({ b: 2 }, { b: 2, a: 1 });
  });

  test("doesn't allow keys to have different types", () => {
    // @ts-expect-error [ts2322] - `number` isn't assignable to `string`
    hasSubObject({ a: "a" }, { a: 1 });

    // @ts-expect-error [ts2322] - object isn't assignable to `string`
    hasSubObject({ a: "a" }, { a: { b: 2 } });

    // @ts-expect-error [ts2322] - `string` isn't assignable to object
    hasSubObject({ a: { b: 2 } }, { a: "a" });
  });

  test("allows keys to have different types when types are overlapping", () => {
    // ok - union type in super-object
    hasSubObject({ a: $typed<number | string>() }, { a: 1 });

    // ok - union type in sub-object
    hasSubObject({ a: "a" }, { a: $typed<number | string>() });

    // ok - union type in both super-object and sub-object
    hasSubObject(
      { a: $typed<number | string>() },
      { a: $typed<boolean | number>() },
    );
  });

  test("allows const types", () => {
    // ok - const value
    hasSubObject({ a: 2, b: 2 }, { a: 1 } as const);
  });

  test("only allows valid objects to be passed", () => {
    // @ts-expect-error [ts2345] - only allow valid objects to be passed
    hasSubObject({ a: 2 } as unknown, { a: 1 });

    // @ts-expect-error [ts2345] - only allow valid objects to be passed
    hasSubObject({ a: 2 }, { a: 1 } as unknown);
  });

  test("allows nested objects", () => {
    // ok - nested objects
    hasSubObject({ a: { b: 1, c: 2 } }, { a: { b: 1, c: 2 } });

    // ok - deep-nested objects
    hasSubObject({ a: { b: { c: 2 } } }, { a: { b: { c: 2 } } });

    // ok - optional keys in sub-object
    hasSubObject({ a: { b: 1 } }, {
      a: { b: 1 },
    } as { a?: { b?: number } });

    // ok - optional keys in super-object
    hasSubObject({ a: { b: 1 } } as { a?: { b?: number } }, {
      a: { b: 1 },
    });
  });

  test("doesn't allow nested objects to have missing keys", () => {
    // @ts-expect-error [ts2322] - nested sub-object doesn't have `c` key
    hasSubObject({ a: { b: 1, c: 2 } }, { a: { b: 1 } });

    // @ts-expect-error [ts2379] - nested sub-object doesn't have `c` key (works with optional key)
    hasSubObject({ a: { b: 1, c: 2 } }, { a: { b: 1 } } as {
      a?: { b: number };
    });
  });

  test("doesn't allow nested objects to have extra keys", () => {
    // @ts-expect-error [ts2322] - nested sub-object has extra key `c`
    hasSubObject({ a: { b: 1 } }, { a: { b: 1, c: 2 } });

    hasSubObject({ a: { b: 1 } } as { a?: { b: number } }, {
      // @ts-expect-error ts[2322] - nested sub-object has extra key `c` (works with optional key)
      a: { b: 1, c: 2 },
    });
  });

  test("doesn't allow nested objects keys to have different types", () => {
    // @ts-expect-error [ts2322] - nested sub-object has wrong value types
    hasSubObject({ a: { b: 4, c: "c" } }, { a: { b: 1, c: 2 } });

    // @ts-expect-error [ts2322] - deep-nested sub-object has wrong value types
    hasSubObject({ a: { b: { c: 2 } } }, { a: { b: { c: "2" } } });

    // @ts-expect-error [ts2322] - properly compares primitive and non-primitive types
    hasSubObject({ a: { b: "a" } }, { a: { b: { c: 2 } } });

    // @ts-expect-error [ts2322] - properly compares primitive and non-primitive types
    hasSubObject({ a: { b: { c: 2 } } }, { a: { b: "a" } });
  });

  test("allows nested objects keys to have different types when types are overlapping", () => {
    // ok - union type in nested super-object
    hasSubObject({ a: { b: $typed<number | string>() } }, { a: { b: 1 } });

    // ok - union type in nested sub-object
    hasSubObject({ a: { b: 1 } }, { a: { b: $typed<number | string>() } });

    // ok - union type in both nested super-object and sub-object
    hasSubObject(
      { a: { b: $typed<boolean | number>() } },
      { a: { b: $typed<number | string>() } },
    );
  });

  test("allows interfaces", () => {
    interface AB {
      a: number;
      b: number;
    }

    interface A {
      a: number;
    }

    expectTypeOf(
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- preserves the named interface; that's what this test exercises.
      hasSubObject({ a: 1, b: 2 } as AB, { a: 1 } as A),
    ).toEqualTypeOf<boolean>();
  });

  test("narrows with empty object", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject(obj, {})) {
      expectTypeOf(obj).toMatchObjectType<{ a?: string; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows with same object", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject(obj, obj)) {
      expectTypeOf(obj).toMatchObjectType<{ a?: string; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows optional field to required", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject(obj, { a: "a" })) {
      expectTypeOf(obj).toMatchObjectType<{ a: string; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows field to constant type", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject(obj, { a: "a" } as const)) {
      expectTypeOf(obj).toMatchObjectType<{ a: "a"; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows with sub-object union type field", () => {
    const obj: { a?: string; b?: number; c?: boolean } = {};

    if (hasSubObject(obj, { c: $typed<boolean | number>() })) {
      expectTypeOf(obj).toMatchObjectType<{
        a?: string;
        b?: number;
        c: boolean;
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a?: string;
        b?: number;
        c?: boolean;
      }>();
    }
  });

  test("narrows union types", () => {
    const obj: { a?: string; b?: number; c?: number | string } = {};

    if (hasSubObject(obj, { c: true } as { c?: boolean | number })) {
      expectTypeOf(obj).toMatchObjectType<{
        a?: string;
        b?: number;
        c?: number;
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a?: string;
        b?: number;
        c?: number | string;
      }>();
    }
  });

  test("narrows nested fields with sub-object union types", () => {
    const obj = {
      a: { foo: "test", bar: true },
      b: { foo: "test", bar: true },
    };

    if (
      hasSubObject(obj, {
        a: { foo: $typed<number | string>(), bar: true },
        b: { foo: "test", bar: $typed<boolean | number>() },
      })
    ) {
      expectTypeOf(obj).toMatchObjectType<{
        a: { foo: string; bar: boolean };
        b: { foo: string; bar: boolean };
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a: { foo: string; bar: boolean };
        b: { foo: string; bar: boolean };
      }>();
    }
  });

  test("narrows nested fields with union types", () => {
    const obj = {
      a: { foo: "test" as number | string, bar: true },
      b: { foo: "test", bar: true as boolean | number },
    };

    if (
      hasSubObject(obj, {
        a: { foo: 12, bar: true },
        b: { foo: "test", bar: true },
      })
    ) {
      expectTypeOf(obj).toMatchObjectType<{
        a: { foo: number; bar: boolean };
        b: { foo: string; bar: boolean };
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a: { foo: number | string; bar: boolean };
        b: { foo: string; bar: boolean | number };
      }>();
    }
  });
});

describe("data-last", () => {
  test("returns boolean", () => {
    expectTypeOf(
      pipe({ a: 2 }, hasSubObject({ a: 1 })),
    ).toEqualTypeOf<boolean>();
  });

  test("doesn't require sub-object to have all keys", () => {
    // ok
    hasSubObject({ b: 2 })({ a: 1, b: 2 });
    // ok
    pipe({ a: 1, b: 2 }, hasSubObject({ b: 2 }));
  });

  test("doesn't allow sub-object to have distinct keys from super-object", () => {
    // @ts-expect-error [ts2353] - non-matching key
    hasSubObject({ a: 1 })({ b: 2 });
    // @ts-expect-error [ts2345] - non-matching key
    pipe({ b: 2 }, hasSubObject({ a: 1 }));

    // @ts-expect-error [ts2353] - non-matching key
    hasSubObject({ b: 2, a: 1 })({ b: 2 });
    // @ts-expect-error [ts2345] - non-matching key
    pipe({ b: 2 }, hasSubObject({ b: 2, a: 1 }));
  });

  test("doesn't allow keys to have different types", () => {
    // @ts-expect-error [ts2322] - `string` isn't assignable to `number`
    hasSubObject({ a: 1 })({ a: "a" });
    // @ts-expect-error [ts2345] - `string` isn't assignable to `number`
    pipe({ a: "a" }, hasSubObject({ a: 1 }));

    // @ts-expect-error [ts2322] - `string` isn't assignable to object
    hasSubObject({ a: { b: 2 } })({ a: "a" });
    // @ts-expect-error [ts2345] - `string` isn't assignable to object
    pipe({ a: "a" }, hasSubObject({ a: { b: 2 } }));

    // @ts-expect-error [ts2322] - object isn't assignable to `string`
    hasSubObject({ a: "a" })({ a: { b: 2 } });
    // @ts-expect-error [ts2345] - object isn't assignable to `string`
    pipe({ a: { b: 2 } }, hasSubObject({ a: "a" }));
  });

  test("allows keys to have different types when types are overlapping", () => {
    // ok - union type in super-object
    hasSubObject({ a: 1 })({ a: $typed<number | string>() });
    pipe({ a: $typed<number | string>() }, hasSubObject({ a: 1 }));

    // ok - union type in sub-object
    hasSubObject({ a: $typed<number | string>() })({ a: "a" });
    pipe({ a: "a" }, hasSubObject({ a: $typed<number | string>() }));

    // ok - union type in both super-object and sub-object
    hasSubObject({ a: $typed<boolean | number>() })({
      a: $typed<number | string>(),
    });
    pipe(
      { a: $typed<number | string>() },
      hasSubObject({ a: $typed<boolean | number>() }),
    );
  });

  test("allows const types", () => {
    // ok - const value
    pipe({ a: 2, b: 2 }, hasSubObject({ a: 1 } as const));
  });

  test("only allows valid objects to be passed", () => {
    // @ts-expect-error [ts2345] - only allow valid objects to be passed
    hasSubObject({ a: 1 })($typed<unknown>());
    // @ts-expect-error [ts2345] - only allow valid objects to be passed
    pipe({ a: 2 } as unknown, hasSubObject({ a: 1 }));
  });

  test("allows nested objects", () => {
    // ok - nested objects
    hasSubObject({ a: { b: 1, c: 2 } })({ a: { b: 1, c: 2 } });
    pipe({ a: { b: 1, c: 2 } }, hasSubObject({ a: { b: 1, c: 2 } }));

    // ok - deep-nested sub-object
    hasSubObject({ a: { b: { c: 2 } } })({ a: { b: { c: 2 } } });
    pipe({ a: { b: { c: 2 } } }, hasSubObject({ a: { b: { c: 2 } } }));

    // ok - optional keys in sub-object
    hasSubObject({ a: { b: 1 } } as { a?: { b?: number } })({ a: { b: 1 } });
    pipe(
      { a: { b: 1 } },
      hasSubObject({ a: { b: 1 } } as { a?: { b?: number } }),
    );

    // ok - optional keys in super-object
    hasSubObject({ a: { b: 1 } })($typed<{ a?: { b?: number } }>());
    pipe(
      { a: { b: 1 } } as { a?: { b?: number } },
      hasSubObject({ a: { b: 1 } }),
    );
  });

  test("doesn't allow nested objects to have missing keys", () => {
    // @ts-expect-error [ts2322] - nested sub-object doesn't have `c` key
    hasSubObject({ a: { b: 1 } })({ a: { b: 1, c: 2 } });
    // @ts-expect-error [ts2345] - nested sub-object doesn't have `c` key
    pipe({ a: { b: 1, c: 2 } }, hasSubObject({ a: { b: 1 } }));

    hasSubObject({ a: { b: 1 } } as { a?: { b: number } })({
      // @ts-expect-error [ts2322] - nested sub-object doesn't have `c` key (works with optional key)
      a: { b: 1, c: 2 },
    });
    pipe(
      { a: { b: 1, c: 2 } },
      // @ts-expect-error [ts2345] - nested sub-object doesn't have `c` key (works with optional key)
      hasSubObject({ a: { b: 1 } } as { a?: { b: number } }),
    );
  });

  test("doesn't allow nested objects to have extra keys", () => {
    // @ts-expect-error [ts2322] - nested sub-object has extra key `c`
    hasSubObject({ a: { b: 1, c: 2 } })({ a: { b: 1 } });
    // @ts-expect-error [ts2345] - nested sub-object has extra key `c`
    pipe({ a: { b: 1 } }, hasSubObject({ a: { b: 1, c: 2 } }));

    // @ts-expect-error [ts2379] - nested sub-object has extra key `c` (works with optional key)
    hasSubObject({ a: { b: 1, c: 2 } })({ a: { b: 1 } } as {
      a?: { b: number };
    });
    pipe(
      { a: { b: 1 } } as { a?: { b: number } },
      // @ts-expect-error [ts2345] - nested sub-object has extra key `c` (works with optional key)
      hasSubObject({ a: { b: 1, c: 2 } }),
    );
  });

  test("doesn't allow nested objects keys to have different types", () => {
    // @ts-expect-error [ts2322] - nested sub-object has wrong value types
    hasSubObject({ a: { b: 1, c: 2 } })({ a: { b: 4, c: "c" } });
    // @ts-expect-error [ts2345] - nested sub-object has wrong value types
    pipe({ a: { b: 4, c: "c" } }, hasSubObject({ a: { b: 1, c: 2 } }));

    // @ts-expect-error [ts2322] - deep-nested sub-object has wrong value types
    hasSubObject({ a: { b: { c: "2" } } })({ a: { b: { c: 2 } } });
    // @ts-expect-error [ts2345] - deep-nested sub-object has wrong value types
    pipe({ a: { b: { c: 2 } } }, hasSubObject({ a: { b: { c: "2" } } }));

    // @ts-expect-error [ts2322] - properly compares primitive and non-primitive types
    hasSubObject({ a: { b: { c: 2 } } })({ a: { b: "a" } });
    // @ts-expect-error [ts2345] - properly compares primitive and non-primitive types
    pipe({ a: { b: "a" } }, hasSubObject({ a: { b: { c: 2 } } }));

    // @ts-expect-error [ts2322] - properly compares primitive and non-primitive types
    hasSubObject({ a: { b: "a" } })({ a: { b: { c: 2 } } });
    // @ts-expect-error [ts2345] - properly compares primitive and non-primitive types
    pipe({ a: { b: { c: 2 } } }, hasSubObject({ a: { b: "a" } }));
  });

  test("allows nested objects keys to have different types when types are overlapping", () => {
    // ok - union type in nested super-object
    hasSubObject({ a: { b: 1 } })({ a: { b: $typed<number | string>() } });
    pipe(
      { a: { b: $typed<number | string>() } },
      hasSubObject({ a: { b: 1 } }),
    );

    // ok - union type in nested sub-object
    hasSubObject({ a: { b: $typed<number | string>() } })({ a: { b: 1 } });
    pipe(
      { a: { b: 1 } },
      hasSubObject({ a: { b: $typed<number | string>() } }),
    );

    // ok - union type in both nested super-object and sub-object
    hasSubObject({
      a: { b: $typed<number | string>() },
    })({
      a: { b: $typed<boolean | number>() },
    });
    pipe(
      { a: { b: $typed<boolean | number>() } },
      hasSubObject({ a: { b: $typed<number | string>() } }),
    );
  });

  test("allows interfaces", () => {
    interface AB {
      a: number;
      b: number;
    }

    interface A {
      a: number;
    }

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- preserves the named interface; that's what this test exercises.
    hasSubObject({ a: 1 } as A)({ a: 1, b: 2 } as AB);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- preserves the named interface; that's what this test exercises.
    pipe({ a: 1, b: 2 } as AB, hasSubObject({ a: 1 } as A));
  });

  test("narrows with empty object", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject({})(obj)) {
      expectTypeOf(obj).toMatchObjectType<{ a?: string; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows with same object", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject(obj)(obj)) {
      expectTypeOf(obj).toMatchObjectType<{ a?: string; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows optional field to required", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject({ a: "a" })(obj)) {
      expectTypeOf(obj).toMatchObjectType<{ a: string; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows field to constant type", () => {
    const obj = {} as { a?: string; b?: number };

    if (hasSubObject({ a: "a" } as const)(obj)) {
      expectTypeOf(obj).toMatchObjectType<{ a: "a"; b?: number }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{ a?: string; b?: number }>();
    }
  });

  test("narrows with sub-object union type field", () => {
    const obj: { a?: string; b?: number; c?: boolean } = {};

    if (hasSubObject({ c: $typed<boolean | number>() })(obj)) {
      expectTypeOf(obj).toMatchObjectType<{
        a?: string;
        b?: number;
        c: boolean;
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a?: string;
        b?: number;
        c?: boolean;
      }>();
    }
  });

  test("narrows union types", () => {
    const obj: { a?: string; b?: number; c?: number | string } = {};

    if (hasSubObject({ c: true } as { c?: boolean | number })(obj)) {
      expectTypeOf(obj).toMatchObjectType<{
        a?: string;
        b?: number;
        c?: number;
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a?: string;
        b?: number;
        c?: number | string;
      }>();
    }
  });

  test("narrows nested fields with sub-object union types", () => {
    const obj = {
      a: { foo: "test", bar: true },
      b: { foo: "test", bar: true },
    };

    if (
      hasSubObject({
        a: { foo: $typed<number | string>(), bar: true },
        b: { foo: "test", bar: $typed<boolean | number>() },
      })(obj)
    ) {
      expectTypeOf(obj).toMatchObjectType<{
        a: { foo: string; bar: boolean };
        b: { foo: string; bar: boolean };
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a: { foo: string; bar: boolean };
        b: { foo: string; bar: boolean };
      }>();
    }
  });

  test("narrows nested fields with union types", () => {
    const obj = {
      a: { foo: "test" as number | string, bar: true },
      b: { foo: "test", bar: true as boolean | number },
    };

    if (
      hasSubObject({
        a: { foo: 12, bar: true },
        b: { foo: "test", bar: true },
      })(obj)
    ) {
      expectTypeOf(obj).toMatchObjectType<{
        a: { foo: number; bar: boolean };
        b: { foo: string; bar: boolean };
      }>();
    } else {
      expectTypeOf(obj).toEqualTypeOf<{
        a: { foo: number | string; bar: boolean };
        b: { foo: string; bar: boolean | number };
      }>();
    }
  });

  test("type parameters inferred through composition", () => {
    expectTypeOf(
      filter(
        [] as ({ type: "a"; a: number } | { type: "b"; b: string })[],
        isNot(hasSubObject({ type: "a" })),
      ),
    ).toEqualTypeOf<({ type: "a"; a: number } | { type: "b"; b: string })[]>();
  });
});
