import type { Prefixes } from "./internal/types/Prefixes";
import type { RemedaTypeError } from "./internal/types/RemedaTypeError";
import type { StrictFunction } from "./internal/types/StrictFunction";
import type { TupleParts } from "./internal/types/TupleParts";

type PartialBindError<
  Message extends string,
  Metadata = never,
> = RemedaTypeError<"partialBind", Message, { metadata: Metadata }>;

// Inside a generic function, `Prefixes` stays deferred on generic rest params
// (`...args: Args`), and TypeScript can't check an argument against a deferred
// conditional type. Through an indexed access it checks the argument against
// the type's constraint instead, where `Args` is `unknown[]`.
type BindablePrefixes<T extends readonly unknown[]> = (T extends unknown
  ? {
      prefixes:
        | Prefixes<T>
        // A generic rest item (`...items: Item[]`) also keeps parts of
        // `Prefixes` deferred, so the prefixes of the required params are
        // listed on their own.
        | Prefixes<TupleParts<T>["required"]>;
    }
  : never)["prefixes"];

type RemovePrefix<
  T extends readonly unknown[],
  Prefix extends readonly unknown[],
> = Prefix extends readonly []
  ? T
  : T extends readonly [infer THead, ...infer TRest]
    ? Prefix extends readonly [infer PrefixHead, ...infer PrefixRest]
      ? // A parameter list in a union that the bound argument doesn't fit
        // isn't the one that is called.
        [PrefixHead] extends [THead]
        ? RemovePrefix<TRest, PrefixRest>
        : never
      : // Prefix (as a whole) extends readonly THead[].
        // Prefix could possibly be empty, so this has to be THead?.
        [THead?, ...RemovePrefix<TRest, Prefix>]
    : // T has an optional or rest parameter last. If T is a parameter list,
      // this can only happen if we have optional arguments or a rest param;
      // both cases are similar.
      // The first item is read through its index: inferring it fails on
      // arrays of TypeScript's internal `missing` type (see `TupleParts`).
      T extends readonly [unknown?, ...infer TRest]
      ? Prefix extends readonly [infer PrefixHead, ...infer PrefixRest]
        ? [PrefixHead] extends [T[0]]
          ? RemovePrefix<TRest, PrefixRest>
          : never
        : TRest
      : // We got passed a parameter list that isn't what we expected; this is
        // an internal error.
        PartialBindError<"Function parameter list has unexpected shape", T>;

/**
 * Creates a function that calls `func` with `partial` put before the arguments
 * it receives.
 *
 * Can be thought of as "freezing" some portion of a function's arguments,
 * resulting in a new function with a simplified signature.
 *
 * @param func - The function to wrap.
 * @param partial - The arguments to put before.
 * @returns A partially bound function.
 * @signature
 *    partialBind(func, ...partial);
 * @example
 *    const fn = (x: number, y: number, z: number) => x * 100 + y * 10 + z;
 *    const partialFn = partialBind(fn, 1, 2);
 *    partialFn(3); //=> 123
 *
 *    const logWithPrefix = partialBind(console.log, "[prefix]");
 *    logWithPrefix("hello"); //=> "[prefix] hello"
 * @dataFirst
 * @category Function
 * @see partialLastBind
 */
export function partialBind<
  F extends StrictFunction,
  PrefixArgs extends BindablePrefixes<Parameters<F>>,
  RemovedPrefix extends RemovePrefix<Parameters<F>, PrefixArgs>,
>(
  func: F,
  ...partial: PrefixArgs
): (
  ...rest: RemovedPrefix extends readonly unknown[] ? RemovedPrefix : never
) => ReturnType<F> {
  // @ts-expect-error [ts2345, ts2322] -- TypeScript infers the generic sub-
  // types too eagerly, making itself blind to the fact that the types match
  // here.
  return (...rest) => func(...partial, ...rest);
}
