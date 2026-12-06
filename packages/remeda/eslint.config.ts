import eslint from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import prettierConfig from "eslint-config-prettier";
import jsdoc from "eslint-plugin-jsdoc";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: [".tmp", "coverage", "dist"],
  },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  eslintPluginUnicorn.configs.recommended,
  prettierConfig,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // === JSDoc ==============================================================

    // We only need JSDocs in our actual library code, and we can skip config
    // files and tests.
    files: ["src/**/*.ts"],
    ignores: ["*.test.ts", "*.test-d.ts"],

    // Start with the recommended config
    ...jsdoc.configs["flat/recommended-typescript"],

    settings: {
      jsdoc: {
        // We only require JSDoc for top-level function exports. Assuming that
        // each function has overrides, we only require JSDocs for the
        // overrides (which are TSDeclareFunction) and not the implementation
        // (which is a FunctionDeclaration).
        contexts: ["ExportNamedDeclaration > TSDeclareFunction"],
      },
    },

    rules: {
      ...jsdoc.configs["flat/recommended-typescript"].rules,

      // Correctness
      "jsdoc/check-tag-names": [
        "error",
        {
          // Non-standard JSDoc tags we use to generate documentation.
          definedTags: [
            "category",
            "dataFirst",
            "dataLast",
            "lazy",
            "signature",
          ],
        },
      ],
      "jsdoc/no-bad-blocks": "error",
      "jsdoc/no-blank-blocks": "error",
      "jsdoc/no-blank-block-descriptions": "error",
      "jsdoc/require-asterisk-prefix": "error",

      // Completeness
      "jsdoc/no-restricted-syntax": [
        // TODO: Requires manual fixes, enable in a separate PR.
        "off",
        {
          contexts: [
            {
              comment:
                "JsdocBlock:not(*:has(JsdocTag[tag=/(dataFirst|dataLast)/]))",
              context: "ExportNamedDeclaration, TSDeclareFunction",
              message: "JSDoc must include either @dataFirst or @dataLast.",
            },
            {
              comment: "JsdocBlock:not(*:has(JsdocTag[tag=signature]))",
              context: "ExportNamedDeclaration, TSDeclareFunction",
              message: "JSDoc must include @signature.",
            },
          ],
        },
      ],
      "jsdoc/require-jsdoc": [
        // TODO: Requires manual fixes, enable in a separate PR.
        "off",
        { enableFixer: false, require: { FunctionDeclaration: false } },
      ],
      "jsdoc/require-description": "error",
      "jsdoc/require-example": [
        "warn",
        {
          enableFixer: false,
          // We don't need examples on hidden signatures, they are used to
          // exempt edge-case signatures from the docs site and the user only
          // sees them when they already hit a case where they match.
          exemptedBy: ["hidden"],
        },
      ],
      // TODO: Requires manual fixes, enable in a separate PR.
      "jsdoc/require-returns": "off",
      // TODO: Requires manual fixes, enable in a separate PR.
      "jsdoc/require-throws": "off",

      // Style
      "jsdoc/no-multi-asterisks": ["warn", { allowWhitespace: true }],
      "jsdoc/require-description-complete-sentence": [
        "warn",
        { abbreviations: ["etc", "e.g", "i.e"] },
      ],
      "jsdoc/require-hyphen-before-param-description": [
        "error",
        "always",
        { tags: { "*": "never" } },
      ],
      "jsdoc/sort-tags": [
        "error",
        {
          tagSequence: [
            {
              tags: [
                "param",
                "returns",
                "signature",
                "example",
                "dataFirst",
                "dataLast",
                "lazy",
                "category",
              ],
            },
          ],
          linesBetween: 0,
        },
      ],
      "jsdoc/tag-lines": ["error", "any", { startLines: 1 }],
    },
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "warn",
    },
    rules: {
      // Whenever we call a built-in function we want to be as transparent as
      // possible so we pass the callback directly without wrapping it with an
      // arrow function. Our typing provides the safety needed here.
      "unicorn/no-array-callback-reference": "off",

      // Each utility uses the loop that measures fastest for it, and for some
      // (e.g., `groupBy`, `partition`) that's `forEach`.
      "unicorn/no-for-each": "off",

      // We prefer `jsdoc/require-asterisk-prefix`.
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",

      // This isn't very useful in a utility library, a lot of utilities need to
      // access arrays in a random-access way.
      "@typescript-eslint/no-non-null-assertion": "off",

      // When our return type is just `undefined` (like `first([])`) this rule
      // considers the function as returning `void` (which is technically
      // correct because assigning a void function to a variable will result in
      // `undefined`), but this is not an error, it's by design. I don't know
      // what this rule expects us to do in those cases so turning it off for
      // now instead...`
      "@typescript-eslint/no-confusing-void-expression": "off",

      // TODO: These rules allow us to really standardize our codebase, but they also do sweeping changes to the whole codebase which is very noisy. We should do it in one sweep sometime in the future.
      "@typescript-eslint/naming-convention": "off",
      "unicorn/name-replacements": "off",

      // TODO [>2]: When node 18 reaches end-of-life bump target lib to ES2023+ and consider enabling this rule. Its fixes replace sorting a copy with `toSorted`, which measured slower than `concat().sort()` in `sortBy` on small arrays, so each one should be benchmarked.
      "unicorn/no-array-sort": "off",

      // This rule trades perf for readability by suggesting the spread
      // operator, which is slower than built-ins like `concat` in real-world
      // scenarios. If enabling, each suggested fix should be benchmarked.
      "unicorn/prefer-spread": "off",

      // === ESLint ============================================================
      // (We are assuming that the config is extended by eslint's: recommended
      // config)

      // Possible Problems
      "array-callback-return": [
        "warn",
        {
          checkForEach: true,
          // Recommended by unicorn
          // @see https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-useless-undefined.md
          allowImplicit: true,
        },
      ],
      "no-await-in-loop": "error",
      "no-constructor-return": "error",
      "no-inner-declarations": "error",
      "no-promise-executor-return": "error",
      "no-self-compare": "error",
      "no-template-curly-in-string": "warn",
      "no-unmodified-loop-condition": "error",
      "no-unreachable-loop": "error",
      "no-duplicate-imports": "error",
      "no-useless-assignment": "error",
      "require-atomic-updates": "error",

      // Suggestions
      "accessor-pairs": "warn",
      "arrow-body-style": "warn",
      "block-scoped-var": "warn",
      complexity: "warn",
      "consistent-this": "warn",
      curly: "error",
      "default-case-last": "warn",
      eqeqeq: ["error", "always", { null: "always" }],
      "func-name-matching": "warn",
      "func-names": "warn",
      "func-style": ["error", "declaration", { allowArrowFunctions: true }],
      "grouped-accessor-pairs": "warn",
      "guard-for-in": "error",
      "logical-assignment-operators": "warn",
      "new-cap": "warn",
      "operator-assignment": "warn",
      "object-shorthand": "warn",
      "one-var": ["warn", "never"],
      "prefer-arrow-callback": ["error", { allowNamedFunctions: true }],
      "prefer-const": "error",
      "prefer-exponentiation-operator": "error",
      "prefer-named-capture-group": "warn",
      "prefer-numeric-literals": "error",
      "prefer-object-has-own": "warn",
      "prefer-object-spread": "error",
      "prefer-regex-literals": ["error", { disallowRedundantWrapping: true }],
      "prefer-rest-params": "warn",
      "prefer-spread": "error",
      "prefer-template": "error",
      radix: "warn",
      "require-unicode-regexp": "warn",
      "sort-vars": "warn",
      strict: "warn",
      "symbol-description": "warn",
      "vars-on-top": "warn",
      yoda: "warn",

      "no-alert": "error",
      "no-bitwise": "warn",
      "no-caller": "error",
      "no-console": "error",
      "no-div-regex": "warn",
      "no-else-return": ["warn", { allowElseIf: false }],
      "no-eq-null": "warn",
      "no-eval": "error",
      "no-extend-native": "error",
      "no-extra-bind": "error",
      "no-extra-label": "error",
      "no-implicit-coercion": ["error", { disallowTemplateShorthand: true }],
      "no-implicit-globals": "warn",
      "no-iterator": "error",
      "no-label-var": "error",
      "no-labels": "error",
      "no-lone-blocks": "error",
      "no-lonely-if": "warn",
      "no-multi-assign": "error",
      "no-multi-str": "warn",
      "no-negated-condition": "warn",
      "no-new": "error",
      "no-new-func": "error",
      "no-new-wrappers": "error",
      "no-object-constructor": "error",
      "no-proto": "error",
      "no-return-assign": ["warn", "always"],
      "no-script-url": "error",
      "no-sequences": ["error", { allowInParentheses: false }],
      "no-undef-init": "warn",
      "no-underscore-dangle": "warn",
      "no-unneeded-ternary": "warn",
      "no-useless-call": "error",
      "no-useless-computed-key": "warn",
      "no-useless-concat": "warn",
      "no-useless-rename": "error",
      "no-useless-return": "warn",
      "no-var": "warn",
      "no-void": ["warn", { allowAsStatement: true }],

      // These rules have better versions in typescript-eslint. The main purpose
      // of putting them here is to help us detect cases where we enable them
      // accidentally instead of the typescript rule; the fact that they are
      // here doesn't mean they are enabled by any of the eslint default
      // configs.
      "class-methods-use-this": "off",
      "consistent-return": "off",
      "default-param-last": "off",
      "dot-notation": "off",
      "init-declarations": "off",
      "max-params": "off",
      "no-array-constructor": "off",
      "no-dupe-class-members": "off",
      "no-empty-function": "off",
      "no-implied-eval": "off",
      "no-invalid-this": "off",
      "no-loop-func": "off",
      "no-magic-numbers": "off",
      "no-redeclare": "off",
      "no-restricted-imports": "off",
      "no-return-await": "off",
      "no-shadow": "off",
      "no-throw-literal": "off",
      "no-unused-expressions": "off",
      "no-unused-vars": "off",
      "no-use-before-define": "off",
      "no-useless-constructor": "off",
      "prefer-destructuring": "off",
      "prefer-promise-reject-errors": "off",
      "require-await": "off",

      // === Typescript ========================================================
      // (We are assuming that the config is extended by typescript's:
      // strictTypeChecked, and stylisticTypeChecked configs)

      // Types are actually stricter than interfaces because they can't be
      // extended via declaration merging, meaning they are immune to some
      // typing edge-cases that interfaces aren't; in @typescript-eslint's
      // "strict" extension this rule is defined the opposite way though(?!).
      "@typescript-eslint/consistent-type-definitions": ["warn", "type"],

      "@typescript-eslint/consistent-type-imports": [
        "warn",
        { fixStyle: "inline-type-imports" },
      ],

      "@typescript-eslint/no-unused-vars": [
        "error",
        // These options are copied from: https://typescript-eslint.io/rules/no-unused-vars/#benefits-over-typescript
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],

      "@typescript-eslint/class-methods-use-this": "warn",
      "@typescript-eslint/prefer-destructuring": [
        "warn",
        {
          // Destructuring arrays is actually a more expensive operation that
          // involves the array's iterator vs a direct indexed access. This
          // results in less performant code.
          array: false,
          // An options object turns off every kind it leaves out, so object
          // destructuring has to be listed to stay enforced.
          object: true,
        },
      ],
      "@typescript-eslint/promise-function-async": "error",
      "@typescript-eslint/no-use-before-define": [
        "error",
        // We just want to ensure that types are defined before they are used,
        // other than that we don't need this rule...
        { functions: false, variables: false },
      ],
      "@typescript-eslint/strict-boolean-expressions": [
        "warn",
        {
          // As strict as possible...
          allowString: false,
          allowNumber: false,
          allowNullableObject: false,
        },
      ],
      "@typescript-eslint/consistent-type-exports": "warn",
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        { allowExpressions: true },
      ],
      "@typescript-eslint/explicit-member-accessibility": "warn",
      "@typescript-eslint/explicit-module-boundary-types": [
        "warn",
        { allowTypedFunctionExpressions: false },
      ],
      "@typescript-eslint/no-import-type-side-effects": "warn",
      "@typescript-eslint/no-magic-numbers": [
        "warn",
        {
          ignore: [-1, 0, 1, 2, 3],
          ignoreNumericLiteralTypes: true,
        },
      ],
      "@typescript-eslint/no-unnecessary-parameter-property-assignment": "warn",
      "@typescript-eslint/no-unnecessary-qualifier": "warn",
      "@typescript-eslint/parameter-properties": [
        "warn",
        { prefer: "parameter-property" },
      ],
      "@typescript-eslint/prefer-enum-initializers": "warn",
      "@typescript-eslint/prefer-readonly-parameter-types": [
        "error",
        {
          ignoreInferredTypes: true,
          allow: [
            {
              from: "package",
              package: "type-fest",
              name: [
                // A tag carries no runtime data, so mutability is meaningless
                // for it.
                "Tag",
              ],
            },
            {
              from: "lib",
              name: [
                // Built-ins that aren't read-only but aren't detected as such by this rule...
                "Error",
                "Function",
                "IArguments",
                "Iterable",
                "Promise",
                "ReadonlyMap",
                "RegExp",
                "ReadonlySet",
              ],
            },
          ],
        },
      ],
      "@typescript-eslint/no-useless-empty-export": "error",
      "@typescript-eslint/prefer-readonly": "warn",
      "@typescript-eslint/require-array-sort-compare": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        {
          allowDefaultCaseForExhaustiveSwitch: false,
          requireDefaultForNonUnion: true,
        },
      ],
      "@typescript-eslint/default-param-last": "error",
      "@typescript-eslint/method-signature-style": "error",
      "@typescript-eslint/no-loop-func": "error",
      "@typescript-eslint/no-shadow": "error",

      // === Unicorn ==========================================================
      // (We are assuming that the config is extended by unicorns's:
      // flat/recommended config)

      "unicorn/consistent-boolean-name": [
        "error",
        {
          // The data-last overload always trips this rule because it returns
          // the curried function and not the boolean result.
          checkFunctions: "never",
          ignore: [
            // Predicate is a very common way to refer to a callback that
            // returns a boolean value, and is used heavily in MDN
            // documentation too.
            "predicate",
            // The rule doesn't handle the unused params naming convention by
            // default...
            /^_.*$/gu,
          ],
        },
      ],
      "unicorn/consistent-destructuring": "warn",
      "unicorn/custom-error-definition": "warn",
      "unicorn/filename-case": ["error", { case: "camelCase" }],
      "unicorn/no-keyword-prefix": "warn",
      "unicorn/no-unused-properties": "warn",
      "unicorn/no-useless-undefined": ["warn", { checkArguments: false }],
      // Ternaries keep variables `const` and the logic in a single statement,
      // which is worth it even when a branch already holds a ternary.
      "unicorn/prefer-ternary": [
        "error",
        "always",
        { checkNestedTernaries: true },
      ],
      "unicorn/single-line-block-comment-style": ["error", "single-line"],
      "unicorn/switch-case-braces": ["error", "avoid"],
    },
  },
  {
    files: ["src/*.ts"],
    ignores: [
      "src/index.ts",
      "src/**/*.test.ts",
      "src/**/*.test-d.ts",
      "src/**/*.test-prop.ts",
    ],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "/purry$",
              message:
                "Pass the arguments as parameters: purry1-3, purryWithLazy1-3, or a typeof check.",
            },
            {
              regex: String.raw`^(?!\./internal/|type-fest$)`,
              message:
                "Utilities import only from src/internal and type-fest: move what this needs into src/internal.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/internal/*.ts"],
    ignores: ["src/**/*.test.ts", "src/**/*.test-d.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: String.raw`^(?!\./|type-fest$)`,
              message:
                "src/internal sits below the utilities and imports only itself and type-fest: move what this needs into src/internal.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/internal/types/*.ts"],
    ignores: ["src/**/*.test-d.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: String.raw`^(?!\./[^/]+$|type-fest$)`,
              message:
                "Types in src/internal/types import only each other and type-fest: move the type this needs into src/internal/types.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["*.config.js", "*.config.ts"],
    rules: {
      "@typescript-eslint/prefer-readonly-parameter-types": "off",
      "unicorn/filename-case": "off",
    },
  },
  {
    // All Tests
    files: [
      "src/**/*.test.ts",
      "src/**/*.test-d.ts",
      "src/**/*.test-prop.ts",
      "test/**/*.*",
    ],
    plugins: {
      vitest,
    },

    rules: {
      ...vitest.configs.all.rules,
      // The `all` config doesn't actually contain all the rules, its missing
      // all the recommended ones...
      ...vitest.configs.recommended.rules,

      // Makes everything consistent and clear... If someone wants to they can
      // add the word 'it' to the beginning of the test name when if it makes
      // sense.
      "vitest/consistent-test-it": ["warn", { withinDescribe: "test" }],

      // This rule's docs don't provide justification for enabling it and what
      // value it adds. Going by the rule just adds another level of indentation
      // without really adding any interesting semantics.
      "vitest/require-top-level-describe": "off",

      // TODO: When none of the "onlyXXX" options are enabled this rule isn't valuable and doesn't improve the quality of the tests. We can consider enabling some (or all of) those options and see if it makes the tests better without the code being a mess.
      "vitest/prefer-expect-assertions": "off",

      // These aren't valuable when writing tests, they'll just make the tests
      // harder to read and maintain.
      "@typescript-eslint/no-magic-numbers": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "unicorn/max-nested-calls": "off",
      "unicorn/no-duplicate-if-branches": "off",
      "unicorn/no-null": "off",
    },
  },
  {
    // Runtime Tests
    files: ["src/**/*.test.ts"],
    settings: {
      vitest: {
        typecheck: true,
      },
    },
    rules: {
      // The range of things that are acceptable for truthy and falsy is wider
      // than just the boolean `true` and `false`. We prefer our tests only pass
      // on the narrowest cases.
      "vitest/prefer-to-be-truthy": "off",
      "vitest/prefer-to-be-falsy": "off",

      // TODO: This rule might be useful to guide people to break tests into smaller tests that only expect one thing, but there's no reasonable max value we can configure it to that won't end up feeling arbitrary and noisy.
      "vitest/max-expects": "off",
    },
  },
  {
    // Type Tests
    files: ["src/**/*.test-d.ts", "test/**/*.test-d.ts"],
    settings: {
      vitest: {
        typecheck: true,
      },
    },
    languageOptions: {
      globals: vitest.environments.env.globals,
    },
    rules: {
      // We often need to test interfaces concretely and this rule just gets in
      // the way of that.
      "@typescript-eslint/consistent-type-definitions": "off",

      // TODO: A lot of our type tests use @ts-expect-error as the primary way to test that function params are typed correctly. This isn't detected properly by this rule and there's no way to configure it to work; so we disable it for now... There might be other ways to write the tests so that they conform to this rule.
      "vitest/expect-expect": "off",

      // When testing type-predicates (guards) we need to test what happens to
      // the input type after the predicate succeeds and/or fails; we can only
      // do that using conditionals. This rule doesn't matter for type tests
      // because there's no risk of the code not running, the type-checker will
      // check both branches.
      "vitest/no-conditional-in-test": "off",
    },
  },
  {
    // Property Tests
    files: ["src/**/*.test-prop.ts"],
    rules: {
      // Recognize `test.prop` as a test function.
      "vitest/no-standalone-expect": [
        "error",
        { additionalTestBlockFunctions: ["test.prop"] },
      ],
      "vitest/require-hook": ["warn", { allowedFunctionCalls: ["test.prop"] }],

      // The rule is misfiring because `test.prop` is not recognized as a test,
      // so all expects in the file are grouped together when counted. The rule
      // can't be configured to fix this so we can only disable it for now.
      "vitest/max-expects": "off",
    },
  },
  {
    files: ["src/internal/*.ts"],
    rules: {
      // Skip some JSDoc rules for internal-only functions:
      "jsdoc/require-example": "off",
      "jsdoc/require-param": "off",
    },
  },
  {
    files: ["src/internal/types/*.ts"],
    rules: {
      "unicorn/filename-case": [
        "error",
        {
          case: "pascalCase",
          // Our internal directories are not part of our public API and we
          // don't need them to follow the same convention.
          checkDirectories: false,
        },
      ],
    },
  },
);
