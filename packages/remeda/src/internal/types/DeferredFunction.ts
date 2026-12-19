/**
 * Returns the function `F` in a form TypeScript doesn't recognize as a function
 * until the call that returns it is resolved. It's for data-last overloads, so
 * that their data-first calls keep working as the data of functions shaped like
 * `sortBy`.
 *
 * Take `sortBy(take(data, 2), (item) => item.a)`. TypeScript tries `sortBy`'s
 * overloads in order, starting with the data-last one, whose rest parameter of
 * order rules accepts the two arguments too. It infers type parameters in two
 * passes. The first pass sets aside the callback, as it does with any callback
 * whose parameter types come from context, and it also sets aside
 * `take(data, 2)`: TypeScript defers calls to any function with a generic
 * overload that returns a function, so it can infer through higher-order calls
 * like the steps of a `pipe`. With both arguments set aside, nothing rules this
 * overload out yet, so the second pass types the callback against it, and with
 * `T` inferred from nothing, `item` becomes `unknown`. Only then does the
 * overload fail, since `take`'s result isn't an order rule, and TypeScript
 * moves on to the data-first overload. But a callback's parameters are only
 * typed once (https://github.com/microsoft/TypeScript/issues/21525), so `item`
 * stays `unknown`.
 *
 * A conditional type isn't a function type while its check type is still a type
 * parameter, so returning `F` through a conditional on one of the overload's
 * own type parameters keeps TypeScript from deferring the call. The first pass
 * resolves `take(data, 2)`, its result rules out the data-last overload before
 * the callback is typed, and the data-first overload infers `T` from it. One
 * generic overload returning a function is enough to defer a call, so every
 * such overload of the function needs it.
 *
 * `Deferral` is a type parameter the overload declares for this alone, with
 * `unknown` as its default. Nothing infers it, so it takes its default as soon
 * as the call is resolved, and the result is `F` again. A type parameter that
 * an argument infers stays one when the argument is typed by a type parameter
 * of the caller (`take(n)` inside `<N extends number>(n: N) => ...`), and the
 * result would never become a function.
 *
 * It only fits overloads whose type parameters all come from their own
 * arguments, returning a function that is itself generic in the data, like
 * `take(n)` returning `<T>(data: T) => Take<T, N>`. An overload that infers its
 * type parameters from the call it's in, like `map(callback)` inferring `T`
 * from the previous step of a `pipe`, has to stay deferred: `pipe` resolves its
 * deferred steps in order, once the steps before them are known, and resolving
 * `map(callback)` early, while an earlier step like `tap(fn)` is still
 * deferred, infers `T` from nothing.
 *
 * @example
 *   function take<N extends number, Deferral = unknown>(
 *     n: N,
 *   ): DeferredFunction<
 *     <T extends TupleInferringArray>(data: T) => Take<T, N>,
 *     Deferral
 *   >;
 */
export type DeferredFunction<F, Deferral> = Deferral extends unknown
  ? F
  : never;
