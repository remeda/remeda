// Built-ins that print or describe their whole value. The pattern matches the
// result of `Object.prototype.toString`, which also detects built-ins from
// another realm (e.g., an iframe), and polyfills.
const READABLE_TAG_RE =
  /^\[object (?:BigInt|Boolean|Date|DOM(?:Matrix|Point|Quad|Rect)(?:ReadOnly)?|Intl\.Locale|Number|RegExp|Temporal\.\w+|URL|URLSearchParams)\]$/u;

export function isDeepEqual<T>(data: unknown, other: T): data is T {
  if (data === other || Object.is(data, other)) {
    // We ignore the slight differences between `===` and `Object.is` as both
    // of them largely define equality from a semantic point-of-view.
    return true;
  }

  if (
    typeof data !== "object" ||
    data === null ||
    typeof other !== "object" ||
    other === null
  ) {
    return false;
  }

  const prototype: unknown = Object.getPrototypeOf(data);
  if (
    // If the objects don't share a prototype it's unlikely that they are
    // semantically equal. It is technically possible to build 2 prototypes that
    // act the same but are not equal (at the reference level, checked via
    // `===`) and then create 2 objects that are equal although we would fail on
    // them. Because this is so unlikely, the optimization we gain here for the
    // rest of the function by assuming that `other` is of the same type as
    // `data` is more than worth it.
    !isComparablePrototype(prototype, Object.getPrototypeOf(other))
  ) {
    return false;
  }

  if (Array.isArray(data)) {
    return isDeepEqualArrays(data, other as unknown as readonly unknown[]);
  }

  if (prototype !== null && prototype !== Object.prototype) {
    // Plain objects are by far the most common so they skip these checks.
    if (data instanceof Date) {
      // Invalid dates have a time of `NaN`.
      return Object.is(data.getTime(), (other as unknown as Date).getTime());
    }

    const isEqual = isDeepEqualBuiltIns(data, other);
    if (isEqual !== undefined) {
      return isEqual;
    }
  }

  // At this point we only know that the 2 objects have a comparable prototype and are not
  // any of the previous types. They could be plain objects (Object.prototype),
  // they could be classes, they could be other built-ins, or they could be
  // something weird. We assume that comparing values by keys is enough to judge
  // their equality.

  if (Object.keys(data).length !== Object.keys(other).length) {
    return false;
  }

  for (const entry of Object.entries(data)) {
    const key = entry[0];
    if (
      !Object.hasOwn(other, key) ||
      !isDeepEqual(
        entry[1],
        // @ts-expect-error [ts7053] -- We already checked that `other` has `key`
        other[key],
      )
    ) {
      return false;
    }
  }

  return true;
}

function isComparablePrototype(
  dataPrototype: unknown,
  otherPrototype: unknown,
): boolean {
  if (dataPrototype === otherPrototype) {
    return true;
  }

  if (dataPrototype === null) {
    return otherPrototype === Object.prototype;
  }

  return dataPrototype === Object.prototype && otherPrototype === null;
}

function isDeepEqualArrays(
  data: readonly unknown[],
  other: readonly unknown[],
): boolean {
  if (data.length !== other.length) {
    return false;
  }

  // eslint-disable-next-line unicorn/no-for-loop -- Together with the identity check this is faster for arrays of primitives.
  for (let index = 0; index < data.length; index += 1) {
    if (
      data[index] !== other[index] &&
      !isDeepEqual(data[index], other[index])
    ) {
      return false;
    }
  }

  return true;
}

function isDeepEqualMaps(
  data: ReadonlyMap<unknown, unknown>,
  other: ReadonlyMap<unknown, unknown>,
): boolean {
  if (data.size !== other.size) {
    return false;
  }

  for (const entry of data) {
    const key = entry[0];
    if (!other.has(key) || !isDeepEqual(entry[1], other.get(key))) {
      return false;
    }
  }

  return true;
}

function isDeepEqualSets(
  data: ReadonlySet<unknown>,
  other: ReadonlySet<unknown>,
): boolean {
  if (data.size !== other.size) {
    return false;
  }

  // To ensure we only count each item once we need to "remember" which items of
  // the other set we've already matched against. We do this by creating a copy
  // of the other set and removing items from it as we find them in the data
  // set.
  const otherCopy = [...other];

  for (const dataItem of data) {
    const matchIndex = otherCopy.findIndex((otherItem) =>
      isDeepEqual(dataItem, otherItem),
    );

    if (matchIndex === -1) {
      return false;
    }

    otherCopy.splice(matchIndex, 1);
  }

  return true;
}

/**
 * Compares the built-ins that hold their value outside of their properties.
 *
 * @returns `undefined` when the objects need to be compared by their keys.
 */
function isDeepEqualBuiltIns(data: object, other: object): boolean | undefined {
  if (data instanceof Map) {
    return isDeepEqualMaps(data, other as Map<unknown, unknown>);
  }

  if (data instanceof Set) {
    return isDeepEqualSets(data, other as Set<unknown>);
  }

  if (data instanceof RegExp) {
    return data.toString() === (other as RegExp).toString();
  }

  return isDeepEqualTaggedBuiltIns(data, other);
}

/**
 * Compares the built-ins that are detected by `Object.prototype.toString`.
 *
 * @returns `undefined` when the objects need to be compared by their keys.
 */
function isDeepEqualTaggedBuiltIns(
  data: object,
  other: object,
): boolean | undefined {
  let dataValue: unknown;
  let otherValue: unknown;
  try {
    type Describable = { readonly toJSON: () => unknown };

    const tag = Object.prototype.toString.call(data);
    if (tag === "[object Object]") {
      // Classes are compared by their keys, this lets them skip the rest.
      return undefined;
    }

    if (tag !== "[object DataView]" && ArrayBuffer.isView(data)) {
      return isDeepEqualTypedArrays(data as Uint8Array, other as Uint8Array);
    }

    if (tag === "[object Error]" || tag === "[object DOMException]") {
      return ((data as Error).name === (other as Error).name &&
        (data as Error).message === (other as Error).message) ||
        !isSameTag(other, tag)
        ? undefined
        : false;
    }

    if (
      (tag === "[object FormData]" || tag === "[object Headers]") &&
      // Some libraries (e.g., `form-data`) use these tags for types that aren't
      // iterable.
      typeof (data as Iterable<unknown>)[Symbol.iterator] === "function"
    ) {
      dataValue = [...(data as Iterable<unknown>)];
      otherValue = [...(other as Iterable<unknown>)];
    } else if (!READABLE_TAG_RE.test(tag)) {
      // We can't read any other type, so its keys are all we compare.
      return undefined;
    } else if (
      // In Bun, the JSON of `URLSearchParams` ignores the order of its entries.
      tag !== "[object URLSearchParams]" &&
      typeof (data as Describable).toJSON === "function"
    ) {
      // e.g., `URL`, `DOMRect`.
      dataValue = (data as Describable).toJSON();
      otherValue = (other as Describable).toJSON();
    } else {
      // e.g., `new Number(1)`.
      dataValue = (data as URLSearchParams).toString();
      otherValue = (other as URLSearchParams).toString();
    }

    if (dataValue !== otherValue && !isSameTag(other, tag)) {
      return undefined;
    }
  } catch (error) {
    // The name is checked because the error could be from another realm.
    if ((error as Partial<Error>).name !== "TypeError") {
      // e.g., a stack overflow, which doesn't mean that the value can't be read.
      throw error;
    }

    // The value can't be read (e.g., a typed array and a `Proxy` of one).
    return undefined;
  }

  // The values are compared outside of the `try` so that it doesn't hide a
  // `TypeError` that is thrown while comparing them. These can also have
  // enumerable properties, which are compared as keys.
  return isDeepEqual(dataValue, otherValue) ? undefined : false;
}

// Objects that share a prototype can still be of different types (e.g.,
// `Object.create(Error.prototype)`).
const isSameTag = (other: object, tag: string): boolean =>
  tag === Object.prototype.toString.call(other);

// eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- Typed arrays have no readonly type.
function isDeepEqualTypedArrays(data: Uint8Array, other: Uint8Array): boolean {
  if (data.length !== other.length) {
    return false;
  }

  // eslint-disable-next-line unicorn/no-for-loop -- This is much faster for typed arrays.
  for (let index = 0; index < data.length; index += 1) {
    if (data[index] !== other[index] && !Object.is(data[index], other[index])) {
      return false;
    }
  }

  return true;
}
