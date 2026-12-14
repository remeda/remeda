/**
 * A readonly array constraint that makes TypeScript infer an array literal
 * argument as a tuple (`[number, number]`, not `number[]`), keeping its length
 * and the type at each position. Use it only when the result's type depends on
 * the argument's tuple shape. To also constrain the items' type, use
 * `TupleInferringShape`.
 *
 * Otherwise constrain with `readonly unknown[]`: tuple inference skips the
 * normalization TypeScript applies to array literals, so a callback can't read
 * a property that only some of an inline array's items have.
 *
 * @example
 *   function map<T extends TupleInferringArray, U>(
 *     data: T,
 *     callbackfn: ArrayCallback<T, U>,
 *   ): Mapped<T, U>;
 * @see The type definition of `Promise.all`, which uses the same constraint (https://github.com/microsoft/TypeScript/blob/1df5717b120cddd325deab8b0f2b2c3eecaf2b01/src/lib/es2015.promise.d.ts#L21)
 * @see `TupleInferringShape`
 */
export type TupleInferringArray =
  | readonly unknown[]
  // The empty tuple member is what switches inference to tuples.
  | readonly [];
