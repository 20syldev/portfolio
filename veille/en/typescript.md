---
description: JavaScript with static typing for more robust applications
keywords:
    - TypeScript
    - JavaScript
    - Typing
    - Microsoft
    - Frontend
---

## About TypeScript {#about}

TypeScript is a typed superset of JavaScript that compiles to standard JavaScript. Developed and maintained by Microsoft since 2012, TypeScript adds optional static types to the JavaScript language, making it possible to catch errors at compile time rather than at runtime.

### Main benefits

- **Static typing:** Errors are caught at compile time
- **Improved IntelliSense:** Autocompletion and inline documentation in the editor
- **Safe refactoring:** Rename and restructure code with confidence
- **Interoperability:** Compatible with all existing JavaScript code
- **Rich ecosystem:** Native support in most modern frameworks

### Recent developments

TypeScript evolves quickly, with major releases every 3 months. The latest versions bring significant improvements in performance and new typing features.

## Use cases {#usecases}

### Enterprise applications

TypeScript is particularly well suited to large-scale enterprise applications, where code maintainability and robustness are essential.

### Modern frameworks

All modern JavaScript frameworks offer first-class support for TypeScript: React, Vue, Angular, Next.js, Nest.js, etc.

### NPM libraries

More and more NPM packages are written directly in TypeScript or provide type definitions through DefinitelyTyped.

## Comparison {#comparison}

### TypeScript vs alternatives

**Flow:** Static type system developed by Facebook. Flow offers features similar to TypeScript with a close syntax, but its adoption is far more limited and its ecosystem less developed. TypeScript benefits from much greater community and corporate support.

**PropTypes:** Runtime type validation solution for React. Unlike TypeScript, which checks types at compile time, PropTypes only detects errors during execution. TypeScript offers early error detection and better IDE support.

**JSDoc:** Type annotations in JavaScript comments. JSDoc makes it possible to add type information without transpilation, but does not offer strict compile-time checking like TypeScript. IDE support is limited compared to native TypeScript.

**ReScript:** Strongly typed language that compiles to JavaScript with a very robust type system. ReScript offers superior type safety but implies a steeper learning curve and a syntax different from JavaScript, unlike TypeScript, which remains a superset of JavaScript.

**Plain JavaScript:** JavaScript without typing remains a valid option for small projects or quick prototypes, but TypeScript becomes indispensable for large codebases that require maintainability and collaboration.

## Ecosystem {#ecosystem}

### The TypeScript ecosystem in 2025

#### Utility types

- **type-fest:** Comprehensive collection of advanced utility types for TypeScript, including more than 100 helper types for complex type operations.
- **utility-types:** Popular utility types library covering common type manipulation needs.
- **ts-toolbelt:** Suite of advanced type tools for complex type transformations and type-level programming.
- **ts-reset:** Improves TypeScript's built-in types with stricter and more precise definitions for the standard APIs.

#### Linters and formatting

- **@typescript-eslint:** Official ESLint plugin for TypeScript, enabling static code analysis with typing-specific rules.
- **ts-standard:** Ready-to-use ESLint configuration following TypeScript standards, with no configuration needed.
- **Prettier:** Code formatter with native TypeScript support, ensuring a consistent style across the whole codebase.

#### Build and compilation tools

- **tsc (TypeScript Compiler):** Official TypeScript compiler, the reference for transpiling to JavaScript.
- **esbuild:** Ultra-fast bundler written in Go with native TypeScript support, up to 100x faster than traditional alternatives.
- **swc (Speedy Web Compiler):** Compiler written in Rust offering exceptional performance, used by Next.js and other modern frameworks.
- **Rollup:** Bundler for libraries with excellent TypeScript support through the @rollup/plugin-typescript plugin.
- **Vite:** Next-generation build tool using esbuild in development and Rollup in production, with native TypeScript support.

#### Type definition management

- **DefinitelyTyped:** GitHub repository centralizing more than 9000 type definitions for popular JavaScript packages.
- **@types packages:** NPM packages containing type definitions for third-party JavaScript libraries, installable via npm/yarn.
- **dts-gen:** Automatic generator of type definition files from existing JavaScript code.

## Examples {#examples}

### Practical examples with TypeScript

#### Interfaces and basic annotations

```typescript
// Interface defining the structure of a user
interface User {
    id: number;
    name: string;
    email: string;
    age?: number; // Optional property
}

// Function with typed parameters and a typed return value
function createUser(name: string, email: string): User {
    return {
        id: Math.floor(Math.random() * 1000),
        name,
        email,
    };
}

const user: User = createUser("Alice", "alice@example.com");
```

#### Generics with constraints

```typescript
// Generic function with a type constraint
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}

interface Product {
    name: string;
    price: number;
    stock: number;
}

const product: Product = { name: "Laptop", price: 999, stock: 5 };
const productName = getProperty(product, "name"); // Type: string
const productPrice = getProperty(product, "price"); // Type: number
```

#### Mapped and conditional types

```typescript
// Mapped type making all properties readonly
type Readonly<T> = {
    readonly [P in keyof T]: T[P];
};

// Conditional type extracting the return type of a function
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// Usage with built-in utility types
type UserUpdate = Partial<User>; // All properties optional
type UserKeys = keyof User; // "id" | "name" | "email" | "age"
type UserWithoutId = Omit<User, "id">; // User without the id property
```

#### Type guards and narrowing

```typescript
// Custom type guard
function isString(value: unknown): value is string {
    return typeof value === "string";
}

// Usage of native type guards
function processValue(value: string | number | null) {
    if (value === null) {
        return "Null value";
    }

    if (typeof value === "string") {
        return value.toUpperCase(); // TypeScript knows this is a string
    }

    return value.toFixed(2); // TypeScript knows this is a number
}

// instanceof for classes
class Dog {
    bark() {
        console.log("Woof!");
    }
}

class Cat {
    meow() {
        console.log("Meow!");
    }
}

function makeSound(animal: Dog | Cat) {
    if (animal instanceof Dog) {
        animal.bark();
    } else {
        animal.meow();
    }
}
```

#### Advanced utility types

```typescript
// Pick: Select some properties
type UserPreview = Pick<User, "name" | "email">;

// Record: Create an object type with typed keys and values
type UserRoles = Record<string, "admin" | "user" | "guest">;
const roles: UserRoles = {
    user1: "admin",
    user2: "user",
};

// Exclude and Extract: Union manipulation
type Status = "pending" | "approved" | "rejected" | "cancelled";
type ActiveStatus = Exclude<Status, "cancelled">; // "pending" | "approved" | "rejected"
type FinalStatus = Extract<Status, "approved" | "rejected">; // "approved" | "rejected"

// NonNullable: Remove null and undefined
type MaybeUser = User | null | undefined;
type DefiniteUser = NonNullable<MaybeUser>; // User
```

## Advantages {#advantages}

### Why use TypeScript?

- **Early error detection:** TypeScript identifies type errors, typos, and logic problems at compile time, well before execution in production. This significantly reduces the number of bugs and improves code quality.

- **Exceptional IDE support:** IntelliSense, smart autocompletion, code navigation, automated refactoring, and inline documentation transform the development experience. Modern IDEs (VS Code, WebStorm) take full advantage of type information.

- **Self-documenting code:** Type annotations serve as living documentation that is always up to date. Function signatures, interfaces, and types clearly communicate API contracts without external documentation.

- **Safe, confident refactoring:** Renaming variables, moving code, and changing function signatures becomes safe thanks to type checking. The IDE can identify all usages and guarantee consistency.

- **Increased maintainability:** For large codebases and big teams, TypeScript makes existing code easier to understand, reduces technical debt, and improves collaboration between developers.

- **JavaScript interoperability:** TypeScript is a strict superset of JavaScript. Any valid JavaScript code is valid TypeScript, allowing gradual adoption and use of the existing NPM ecosystem.

- **Mature ecosystem:** Backed by Microsoft and massively adopted by the community, TypeScript benefits from a rich ecosystem with thousands of available type definitions, excellent tooling, and an active community.

## Trends {#trends}

### TypeScript trends and evolutions

#### Universal adoption as the de facto standard

TypeScript became the default choice for new JavaScript projects in 2025. Large companies (Google, Microsoft, Airbnb, Shopify) have migrated massively to TypeScript. The State of JS 2024 confirms that more than 85% of developers use or want to use TypeScript, consolidating its position as an industry standard.

#### Increasingly smart type inference

Recent versions of TypeScript (5.x and 6.x) have considerably improved type inference, reducing the need for explicit annotations. Types are inferred automatically in many contexts, making code more concise while keeping type safety. Control flow analysis has also improved for more precise narrowing.

#### Native integration with modern tools

Next-generation build tools (Vite, Turbopack, esbuild, swc) offer native, optimized TypeScript support. TypeScript compilation has become almost instantaneous thanks to these tools written in compiled languages (Rust, Go). This performance removes the historical friction of TypeScript development.

#### TypeScript-first frameworks and libraries

Modern frameworks are designed with TypeScript from the start: Next.js 15, Astro, SvelteKit, Solid.js, and Qwik favor TypeScript in their documentation and APIs. Popular libraries are migrating to TypeScript or providing first-rate types, making the developer experience exceptional.

## Conclusion {#conclusion}

### TypeScript: the future of JavaScript development

TypeScript has established itself as the essential standard for modern JavaScript development. By combining the flexibility of JavaScript with the robustness of static typing, TypeScript meets the needs of developers and companies to build reliable, maintainable applications at scale.

The future of TypeScript looks promising, with continued improvements in type inference, better integration with modern runtimes, and ever-growing adoption in the JavaScript ecosystem. For any project of significant size or requiring team collaboration, TypeScript is a worthwhile investment that improves code quality, productivity, and developer confidence.

## Resources {#resources}

### To learn

- [Official TypeScript documentation](https://www.typescriptlang.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
- [TypeScript Blog](https://devblogs.microsoft.com/typescript/)
- [TypeScript Exercises](https://typescript-exercises.github.io/)
- [Total TypeScript](https://www.totaltypescript.com/)

## Sources {#sources}

### Bibliographic references

#### Official documentation

- [TypeScript Official Documentation](https://www.typescriptlang.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/overview.html)
- [TypeScript Blog - Microsoft](https://devblogs.microsoft.com/typescript/)
- [TypeScript GitHub Repository](https://github.com/microsoft/TypeScript)

#### Alternatives and comparisons

- [Flow - Static Type Checker](https://flow.org/)
- [Flow vs TypeScript Comparison](https://github.com/niieani/typescript-vs-flowtype)
- [JSDoc Type Annotations](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html)
- [ReScript Language](https://rescript-lang.org/)
- [PropTypes Documentation - React](https://legacy.reactjs.org/docs/typechecking-with-proptypes.html)

#### Ecosystem tools

- [type-fest - Utility Types Collection](https://github.com/sindresorhus/type-fest)
- [utility-types Library](https://github.com/piotrwitek/utility-types)
- [ts-toolbelt - Advanced Type Utils](https://github.com/millsp/ts-toolbelt)
- [@typescript-eslint](https://typescript-eslint.io/)
- [DefinitelyTyped Repository](https://github.com/DefinitelyTyped/DefinitelyTyped)
- [esbuild - Fast Bundler](https://esbuild.github.io/)
- [swc - Speedy Web Compiler](https://swc.rs/)
- [Vite - Next Generation Frontend Tooling](https://vitejs.dev/)

#### Trends and adoption

- [State of JS Survey - TypeScript](https://stateofjs.com/)
- [GitHub Octoverse - TypeScript Rankings](https://octoverse.github.com/)
- [TypeScript Roadmap](https://github.com/microsoft/TypeScript/wiki/Roadmap)
- [TypeScript Performance Improvements](https://devblogs.microsoft.com/typescript/category/performance/)
- [Stack Overflow Developer Survey](https://survey.stackoverflow.co/)
