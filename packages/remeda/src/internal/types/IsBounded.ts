/**
 * Checks if a type is a bounded key: a union of keys that name a finite set of
 * props, such as string, number and symbol literals, and template literals that
 * resolve to a union of them (`a_${1 | 2}`). A wide key (`string`, `number`,
 * `symbol`), a template literal with a wide part (`prefix_${string}`), and a
 * branded key are unbounded.
 */
export type IsBounded<T> = (
  T extends PropertyKey
    ? // Distributing over `T` checks each member of a union on its own.
      // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `Record` makes a bounded key a required prop, which `{}` doesn't satisfy, and an unbounded key an index signature or no prop at all, which it does.
      {} extends Record<T, unknown>
      ? false
      : true
    : false
) extends true
  ? // A union of bounded and unbounded keys (e.g. `"a" | number`) gives
    // `boolean` (`true | false`), but it's bounded only when all its members
    // are.
    true
  : false;
