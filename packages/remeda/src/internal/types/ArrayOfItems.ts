/**
 * The result of a function that takes T and returns its items back as-is in  
 * an array, but might also drop (filter) and/or reorder them in the process
 * (but never mutate them).
 */
export type ArrayOfItems<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown ? T[number][] : never;
