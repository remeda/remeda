/**
 * When any overload of a function is generic and returns a function, as a
 * data-last overload like `take(n)` does, TypeScript skips calls to it while
 * inferring the type parameters of the call around them, and only checks them
 * after typing that call's callbacks. In `sortBy(take(data, 3), callback)`,
 * `sortBy` is left with nothing inferred for its data, so the callback's item
 * is typed as `unknown`.
 *
 * A conditional type isn't a function type while its check type is still a
 * type parameter, so returning `T` through a conditional on one of the
 * overload's type parameters (`Dependency`) keeps TypeScript from skipping
 * those calls.
 *
 * @example
 *   function take<N extends number>(
 *     n: N,
 *   ): DeferredFunction<
 *     <T extends TupleInferringArray>(data: T) => Take<T, N>,
 *     N
 *   >;
 */
export type DeferredFunction<F, Dependency> =
  // Without the brackets the conditional would distribute, so a union
  // `Dependency` would result in a union of one function per member instead of
  // a single function.
  [Dependency] extends [unknown] ? F : never;
