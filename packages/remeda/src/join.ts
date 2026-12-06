import { purry2 } from "./internal/purryByArity";

// Based on type-fest's `Join`.
type JoinableItem = bigint | boolean | number | string | null | undefined;

type Joined<
  T extends readonly JoinableItem[],
  Glue extends string,
> = T extends readonly []
  ? ""
  : T extends readonly [JoinableItem?]
    ? `${EmptyIfNullish<T[0]>}`
    : T extends readonly [
          infer First extends JoinableItem,
          ...infer Tail extends readonly JoinableItem[],
        ]
      ? // A tail that can be empty (a rest element, or only optional items)
        // means the first item can also be the whole result, without glue.
        [] extends Tail
        ? | `${EmptyIfNullish<First>}${Glue}${Joined<Tail, Glue>}`
          | `${EmptyIfNullish<First>}`
        : `${EmptyIfNullish<First>}${Glue}${Joined<Tail, Glue>}`
      : T extends readonly [
            ...infer Head extends readonly JoinableItem[],
            infer Last extends JoinableItem,
          ]
        ? [] extends Head
          ? | `${Joined<Head, Glue>}${Glue}${EmptyIfNullish<Last>}`
            | `${EmptyIfNullish<Last>}`
          : `${Joined<Head, Glue>}${Glue}${EmptyIfNullish<Last>}`
        : string;

// `Array.prototype.join` converts nullish items to an empty string, while
// template literal types print them as "null" and "undefined".
type EmptyIfNullish<Item extends JoinableItem> = Item extends null | undefined
  ? ""
  : Item;

/**
 * Joins the elements of the array by: casting them to a string and
 * concatenating them one to the other, with the provided glue string in between
 * every two elements.
 *
 * When called on a tuple and with stricter item types (union of literal values,
 * the result is strictly typed to the tuples shape and it's item types).
 *
 * @param data - The array to join.
 * @param glue - The string to put in between every two elements.
 * @signature
 *    join(data, glue)
 * @example
 *    join([1,2,3], ",") // => "1,2,3" (typed `string`)
 *    join(['a','b','c'], "") // => "abc" (typed `string`)
 *    join(['hello', 'world'] as const, " ") // => "hello world" (typed `hello world`)
 * @dataFirst
 * @category Array
 */
export function join<
  T extends readonly JoinableItem[] | [],
  Glue extends string,
>(data: T, glue: Glue): Joined<T, Glue>;

/**
 * Joins the elements of the array by: casting them to a string and
 * concatenating them one to the other, with the provided glue string in between
 * every two elements.
 *
 * When called on a tuple and with stricter item types (union of literal values,
 * the result is strictly typed to the tuples shape and it's item types).
 *
 * @param glue - The string to put in between every two elements.
 * @signature
 *    join(glue)(data)
 * @example
 *    pipe([1,2,3], join(",")) // => "1,2,3" (typed `string`)
 *    pipe(['a','b','c'], join("")) // => "abc" (typed `string`)
 *    pipe(['hello', 'world'] as const, join(" ")) // => "hello world" (typed `hello world`)
 * @dataLast
 * @category Array
 */
export function join<
  T extends readonly JoinableItem[] | [],
  Glue extends string,
>(glue: Glue): (data: T) => Joined<T, Glue>;

export function join(
  dataOrGlue: readonly JoinableItem[] | string,
  glue?: string,
): unknown {
  return purry2(joinImplementation, arguments.length, dataOrGlue, glue);
}

const joinImplementation = (data: readonly unknown[], glue: string): string =>
  data.join(glue);
