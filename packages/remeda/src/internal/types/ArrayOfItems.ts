/**
 * A mutable array of `T`'s items, for functions that return some of the
 * input's items, so neither its length nor the positions of its items carry
 * over to the output. A union of arrays results in a union of outputs, as all
 * of the output's items come from the one array that was passed in.
 */
export type ArrayOfItems<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown ? T[number][] : never;
