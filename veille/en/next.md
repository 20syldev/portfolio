---
description: React framework for modern, high-performance web applications
keywords:
    - Next.js
    - React
    - SSR
    - Framework
    - Vercel
---

## About Next.js {#about}

Next.js is an open-source React framework developed by Vercel. It provides an optimized infrastructure for building modern web applications, with excellent support for server-side rendering (SSR), static site generation (SSG), and React Server Components.

### Main features

- **App Router:** Modern architecture based on React Server Components
- **Server & Client Components:** Clear separation between server and client code
- **Streaming SSR:** Progressive rendering to improve the TTFB
- **API Routes:** Built-in API endpoints
- **Automatic optimizations:** Images, fonts and scripts are optimized automatically
- **File-based routing:** Routing based on the file structure

### Latest versions

Next.js evolves quickly, with major versions that bring new features. Version 13 introduced the App Router, and the following versions keep improving performance and the developer experience.

## Rendering patterns {#rendering}

### Static Site Generation (SSG)

Generates the HTML pages at build time. Ideal for content that does not change often.

### Server-Side Rendering (SSR)

Generates the HTML on demand for each request. Perfect for dynamic or personalized content.

### Incremental Static Regeneration (ISR)

Allows static pages to be updated after the build, without regenerating everything.

### Client-Side Rendering (CSR)

Classic client-side rendering for the interactive parts of the application.

## Comparison {#comparison}

### Next.js vs alternatives

**Remix:** Modern React framework emphasizing web standards and nested routes. Remix takes a loader/action pattern approach inspired by the traditional web, with excellent support for progressive enhancement. Unlike Next.js, which favors React Server Components, Remix focuses on web fundamentals and resilience. Excellent for applications that need fine-grained handling of data mutations.

**Astro:** Content-first framework offering a multi-framework approach and an islands architecture. Astro generates static HTML without JavaScript by default and allows partial hydration per component. Ideal for content-heavy sites (blogs, documentation) where performance is critical. Less suited than Next.js to complex interactive applications.

**Nuxt.js:** The equivalent of Next.js for the Vue.js ecosystem, offering similar features (SSR, SSG, ISR, file-based routing). Nuxt 3 benefits from excellent performance thanks to the Nitro server engine and offers a developer experience comparable to Next.js. The choice between the two mainly depends on whether you prefer React or Vue.

**SvelteKit:** The official Svelte framework for full-stack applications. SvelteKit compiles components into highly optimized vanilla JavaScript, resulting in lighter bundles than Next.js. It offers an excellent DX with less boilerplate, but the ecosystem is less mature compared to the React/Next.js ecosystem.

**Gatsby:** React framework historically focused on static generation with a GraphQL data layer. Gatsby excelled at static sites but has lost ground to Next.js, which covers both static and dynamic. Gatsby remains relevant for sites that need to aggregate multiple data sources through GraphQL.

## Ecosystem {#ecosystem}

### The Next.js ecosystem in 2025

#### Deployment platforms

- **Vercel:** Cloud-native platform optimized for Next.js, with instant deployments, automatic preview environments, and a global edge network. Offers the best integration with Next.js features (ISR, Middleware, Server Actions).
- **Netlify:** Full Next.js support with features similar to Vercel, a viable alternative with competitive pricing.
- **AWS Amplify:** AWS serverless solution offering built-in CI/CD and automatic scaling for Next.js applications.
- **Railway:** Simplified modern platform for deploying Next.js with databases, great for personal projects and MVPs.
- **Docker:** Containerization for self-hosted, on-premise deployments or on any cloud provider (AWS, GCP, Azure).

#### Authentication and authorization

- **NextAuth.js (Auth.js):** Official authentication solution for Next.js supporting OAuth, email/password, JWT, and sessions. Native integration with Server Actions and the App Router.
- **Clerk:** Modern authentication service with prebuilt UI components, user management, and an excellent DX.
- **Auth0:** Enterprise-grade identity platform offering authentication, SSO, MFA, and complete user management.
- **Supabase Auth:** Open-source authentication integrated with the Supabase database, with support for social logins and magic links.

#### Databases and ORMs

- **Prisma:** Next-generation ORM with excellent TypeScript support, automatic migrations, and Prisma Studio for data visualization.
- **Drizzle:** Ultra-fast TypeScript-first ORM with excellent type safety and SQL-like queries.
- **Kysely:** Type-safe TypeScript query builder without a heavy abstraction layer, offering fine-grained control over SQL.
- **Supabase:** Managed PostgreSQL database with auto-generated APIs, real-time subscriptions, and storage.

#### API patterns and data fetching

- **tRPC:** End-to-end type safety between client and server without code generation. Ideal for full-stack TypeScript monorepos.
- **GraphQL (Apollo Client, urql):** GraphQL APIs for flexible data fetching with sophisticated caching and code generation.
- **REST APIs:** Native Next.js API Routes for traditional REST endpoints with full support for HTTP methods.
- **Server Actions:** New Next.js 14+ primitives that allow calling server functions directly from components.

#### CMS and content management

- **Contentful:** Enterprise headless CMS with excellent DX, powerful APIs, and a rich text editor.
- **Sanity.io:** Highly customizable real-time CMS with a React Studio and excellent Next.js support.
- **Strapi:** Self-hosted open-source CMS offering a complete control panel and automatically generated APIs.
- **Payload CMS:** Modern TypeScript-first CMS with excellent DX and native Next.js integration.

## Examples {#examples}

### Practical examples with Next.js

#### Server Component with data fetching

```typescript
// app/products/page.tsx - Server Component by default
import { prisma } from '@/lib/prisma';

async function getProducts() {
  // Fetch directly from the database on the server side
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
  return products;
}

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div>
      <h1>Our Products</h1>
      <ul>
        {products.map((product) => (
          <li key={product.id}>{product.name} - {product.price}€</li>
        ))}
      </ul>
    </div>
  );
}
```

#### Server Action for a form mutation

```typescript
// app/products/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';

export async function createProduct(formData: FormData) {
  const name = formData.get('name') as string;
  const price = parseFloat(formData.get('price') as string);

  await prisma.product.create({
    data: { name, price },
  });

  // Revalidate the products page cache
  revalidatePath('/products');
}

// app/products/new/page.tsx
import { createProduct } from '../actions';

export default function NewProductPage() {
  return (
    <form action={createProduct}>
      <input name="name" placeholder="Product name" required />
      <input name="price" type="number" step="0.01" required />
      <button type="submit">Create</button>
    </form>
  );
}
```

#### Middleware for route protection

```typescript
// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const token = request.cookies.get("auth-token");

    // Redirect to login if not authenticated
    if (!token && request.nextUrl.pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // Add custom headers
    const response = NextResponse.next();
    response.headers.set("x-custom-header", "my-value");

    return response;
}

export const config = {
    matcher: ["/dashboard/:path*", "/api/:path*"],
};
```

#### API Route handler (App Router)

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/users
export async function GET(request: NextRequest) {
    try {
        const users = await prisma.user.findMany();
        return NextResponse.json(users);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

// POST /api/users
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const user = await prisma.user.create({ data: body });
        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Failed to create user" }, { status: 400 });
    }
}
```

#### Streaming with Suspense boundaries

```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react';

async function UserStats() {
  // Simulating a slow request
  await new Promise((resolve) => setTimeout(resolve, 2000));
  return <div>Stats loaded: 1,234 users</div>;
}

async function RecentActivity() {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return <div>Last activity: 5 minutes ago</div>;
}

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>

      {/* RecentActivity loads first, then UserStats */}
      <Suspense fallback={<div>Loading activity...</div>}>
        <RecentActivity />
      </Suspense>

      <Suspense fallback={<div>Loading stats...</div>}>
        <UserStats />
      </Suspense>
    </div>
  );
}
```

## Advantages {#advantages}

### Why choose Next.js?

- **React Server Components:** Modern architecture that drastically reduces the size of JavaScript bundles by running components on the server. Significant improvement in performance and initial load time.

- **Automatic optimizations:** Next.js automatically optimizes images (`next/image`), fonts (`next/font`), and third-party scripts, removing the need for manual configuration and ensuring web best practices.

- **Exceptional Developer Experience:** Fast Hot Module Replacement, native TypeScript support, a detailed error overlay, and Fast Refresh make development smooth and enjoyable.

- **Flexible rendering:** Choose between SSR, SSG, ISR, and CSR at the level of each page or component. This flexibility makes it possible to optimize each part of the application according to its specific needs.

- **File-based routing:** Intuitive routing system based on the file tree, with support for shared layouts, loading states, and error boundaries.

- **Edge Computing ready:** Native support for the edge runtime, allowing code to run as close as possible to users for minimal latency.

- **Rich React ecosystem:** Full access to the React ecosystem with thousands of components and libraries, combined with the full-stack features of Next.js.

## Trends {#trends}

### Next.js trends and evolutions

#### Mainstream adoption of React Server Components

Next.js was the first major framework to implement React Server Components in production with the App Router. In 2025, Server Components have become the de facto standard for new Next.js applications, making it possible to split the application between server-only code and client-interactive code. This architecture significantly reduces JavaScript bundles and improves performance.

#### Streaming and Suspense for a better UX

Streaming SSR with Suspense boundaries makes it possible to progressively send the HTML to the browser, improving the TTFB (Time To First Byte) and giving a perception of increased speed. Users see the content section by section rather than waiting for the full load, transforming the user experience.

#### Edge Runtime and Middleware patterns

Edge computing is becoming widespread with Next.js Middleware, which makes it possible to run code on globally distributed edge nodes. This approach reduces latency by processing requests as close as possible to users. Use cases: A/B testing, geolocation, authentication, redirects, and content personalization.

#### Partial Prerendering (PPR) - The future of hybridization

Experimental feature of Next.js 14+ combining the best of static and dynamic. PPR makes it possible to prerender the static structure of a page while leaving "holes" for dynamic content that will be streamed at runtime. This hybrid approach promises the performance of SSG with the flexibility of SSR.

## Conclusion {#conclusion}

### Next.js: the reference full-stack React framework

Next.js has established itself as the reference React framework for modern web applications, offering a complete solution from the frontend to the backend. With React Server Components, automatic optimization, and a mature ecosystem, Next.js makes it possible to build high-performance, scalable applications with an excellent developer experience.

The future of Next.js looks promising, with continuous innovations such as Partial Prerendering, improved edge computing support, and ever deeper integration with the React ecosystem. For any React project that needs SSR, advanced optimizations, or a full-stack architecture, Next.js is the most solid choice in 2025.

## Resources {#resources}

### To learn

- [Official Next.js documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn) - Interactive tutorial
- [Vercel Blog](https://vercel.com/blog)
- [Next.js GitHub](https://github.com/vercel/next.js)
- [Awesome Next.js](https://github.com/unicodeveloper/awesome-nextjs)
- [Next.js Conf Videos](https://nextjs.org/conf)

## Sources {#sources}

### Bibliographic references

#### Official documentation

- [Next.js Official Documentation](https://nextjs.org/docs)
- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Next.js Blog](https://nextjs.org/blog)
- [Vercel Engineering Blog](https://vercel.com/blog)
- [Next.js GitHub Repository](https://github.com/vercel/next.js)
- [Next.js Examples](https://github.com/vercel/next.js/tree/canary/examples)

#### Alternatives and comparisons

- [Remix Framework](https://remix.run/)
- [Astro Build](https://astro.build/)
- [Nuxt.js - The Vue Framework](https://nuxt.com/)
- [SvelteKit Documentation](https://kit.svelte.dev/)
- [Gatsby Framework](https://www.gatsbyjs.com/)
- [Next.js vs Remix Comparison](https://remix.run/blog/remix-vs-next)
- [Framework Benchmarks](https://krausest.github.io/js-framework-benchmark/)

#### Ecosystem and integrations

- [Vercel Platform](https://vercel.com/)
- [NextAuth.js (Auth.js)](https://next-auth.js.org/)
- [Clerk Authentication](https://clerk.com/)
- [Prisma ORM](https://www.prisma.io/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [tRPC - End-to-end typesafe APIs](https://trpc.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Sanity CMS](https://www.sanity.io/)
- [Contentful CMS](https://www.contentful.com/)

#### Trends and architecture

- [React Server Components](https://react.dev/reference/rsc/server-components)
- [Partial Prerendering](https://nextjs.org/docs/app/api-reference/next-config-js/partial-prerendering)
- [Next.js Edge Runtime](https://nextjs.org/docs/app/api-reference/edge)
- [Vercel Edge Network](https://vercel.com/docs/edge-network/overview)
- [Next.js Performance](https://nextjs.org/docs/app/building-your-application/optimizing)
