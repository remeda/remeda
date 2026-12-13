/**
 * Whether `N` is an integer literal.
 *
 * @example
 *   IsIntegerLiteral<3>; //=> true
 *   IsIntegerLiteral<-1>; //=> true
 *   IsIntegerLiteral<number>; //=> false
 *   IsIntegerLiteral<1.5>; //=> false
 *   IsIntegerLiteral<Tagged<1, "brand">>; //=> false
 */
export type IsIntegerLiteral<N extends number> =
  // Checking `number` first keeps a still-generic `N` (e.g., `times` called
  // inside a generic function) from hitting TS2589.
  number extends N
    ? false
    : // Only integer literals stringify to a `${bigint}`.
      `${N}` extends `${bigint}`
      ? true
      : false;
