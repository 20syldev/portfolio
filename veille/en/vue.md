---
description: Progressive JavaScript framework for building user interfaces
keywords:
    - Vue.js
    - JavaScript
    - Framework
    - Frontend
    - SPA
---

## About Vue.js {#about}

Vue.js is a progressive JavaScript framework for building user interfaces. Created by Evan You in 2014, Vue has gained popularity thanks to its simplicity, its flexibility and its gentle learning curve. It can be used both to add interactivity to an existing page and to build complete Single Page Applications (SPAs).

### Philosophy

- **Progressive:** Can be adopted incrementally
- **Approachable:** Clear documentation and a gentle learning curve
- **Versatile:** Rich ecosystem for every type of project
- **Performant:** Optimized Virtual DOM and minimal bundle size

### Vue 3

Version 3 of Vue brought many improvements:

- **Composition API:** A more flexible alternative to the Options API
- **Improved performance:** Rewritten Virtual DOM, better tree-shaking
- **TypeScript:** Improved native support
- **Teleport, Suspense, Fragments:** Powerful new features

## Comparison {#comparison}

### Vue vs alternatives

**React:** The most popular framework, with the largest ecosystem. React uses JSX and a "just JavaScript" approach, whereas Vue favors HTML-like templates that are more familiar to web developers. React needs third-party libraries for routing and state management, while Vue offers official solutions (Vue Router, Pinia). The learning curve is generally steeper for React, but Vue is catching up with React in popularity in some regions such as Asia.

**Angular:** A complete, opinionated framework developed by Google. Angular is more verbose and complex than Vue, with a significantly steeper learning curve. Angular enforces TypeScript and a specific architecture (modules, decorators, dependency injection), while Vue stays flexible and progressive. Vue is about 3x lighter than Angular in bundle size. Angular is better suited to large enterprise applications with large teams.

**Svelte:** A modern framework that compiles components into highly optimized vanilla JavaScript instead of using a Virtual DOM. Svelte produces lighter bundles and delivers exceptional performance. Svelte's syntax is very concise and elegant, similar to Vue but with less boilerplate. However, the Svelte ecosystem is less mature than Vue's, and professional opportunities are rarer.

**Solid.js:** An ultra-performant reactive framework that uses fine-grained reactivity instead of the Virtual DOM. Solid delivers better performance than Vue while keeping an API similar to React's. Excellent for applications that need maximum performance, but the ecosystem is still young compared to Vue's. Solid remains a niche choice for specific use cases.

**Preact:** An ultra-light alternative to React (3KB) with a compatible API. Preact is not directly comparable to Vue because it is a drop-in replacement for React. It is mentioned here because some projects hesitate between Vue and Preact for applications that need a minimal bundle. Vue offers more built-in features (directives, transitions) while Preact favors absolute simplicity.

## Ecosystem {#ecosystem}

### The Vue.js ecosystem in 2025

#### Official tools and core

- **Vite:** Ultra-fast build tool created by Evan You (the creator of Vue). Vite uses ESM in development for instant HMR and Rollup in production. It has become the standard for Vue projects.
- **Vue Router:** Official routing solution with support for nested routes, navigation guards, lazy loading, and excellent TypeScript support.
- **Pinia:** Modern official state management store that replaces Vuex. Simpler API, excellent TypeScript support, DevTools integration, and a modular architecture.
- **VueUse:** Collection of 200+ utility composition functions covering common use cases (localStorage, fetch, sensors, animations).

#### Meta-frameworks and SSR

- **Nuxt.js:** Full-stack Vue framework equivalent to Next.js for React. Offers SSR, SSG, ISR, file-based routing, server API routes, and excellent DX. Nuxt 3 with the Nitro engine delivers exceptional performance.
- **Quasar:** Complete framework for building web applications, mobile apps (Cordova/Capacitor), desktop apps (Electron), and SPAs from a single codebase.
- **Vite-SSR:** Minimalist and flexible SSR solution for Vue built on Vite, a lightweight alternative to Nuxt for simple needs.
- **VitePress:** Static site generator optimized for technical documentation, built on Vite and Vue.

#### UI Component Libraries

- **Vuetify:** The most complete Material Design library for Vue, with 100+ components, customizable themes, and built-in responsive design.
- **Element Plus:** Component suite for enterprise applications with a professional design and a rich palette of complex components (data tables, forms, etc.).
- **Naive UI:** Modern library with excellent dark mode support, TypeScript-first, and a clean design. Optimal performance and reduced bundle size.
- **PrimeVue:** Complete suite of 90+ richly featured components with customizable themes and excellent accessibility support.
- **Ant Design Vue:** Official port of Ant Design for Vue, a complete design system used by many Chinese companies.

#### Testing and quality

- **Vitest:** Ultra-fast unit testing framework created by the Vite team, compatible with the Jest API but much more performant.
- **Vue Test Utils:** Official library for testing Vue components with mounting, queries, and assertions.
- **Cypress Component Testing:** Vue component tests in a real browser with excellent DX and debugging.
- **Playwright:** Cross-browser end-to-end tests for complete Vue applications.

#### Build and tooling

- **Vite:** Current standard, replaces Vue CLI for new projects.
- **Vue CLI:** Legacy scaffolding and build tool based on Webpack, in maintenance mode.
- **Webpack:** Still used in some legacy Vue projects, but Vite is now recommended.

## Single File Components {#sfc}

### .vue format

.vue files let you group the template, script and styles in a single file:

```vue
<template>
    <div class="hello">
        <h1>{{ msg }}</h1>
    </div>
</template>

<script setup>
import { ref } from "vue";

const msg = ref("Hello Vue 3!");
</script>

<style scoped>
.hello {
    color: #42b983;
}
</style>
```

## Examples {#examples}

### Practical examples with Vue.js

#### Composition API with reactivity

```vue
<script setup>
import { ref, reactive, computed, onMounted } from "vue";

// Refs for primitive values
const count = ref(0);
const message = ref("Hello Vue 3!");

// Reactive for objects
const user = reactive({
    name: "Alice",
    email: "alice@example.com",
    age: 25,
});

// Computed property
const doubleCount = computed(() => count.value * 2);

// Function
function increment() {
    count.value++;
}

// Lifecycle hook
onMounted(() => {
    console.log("Component mounted");
});
</script>

<template>
    <div>
        <p>{{ message }}</p>
        <p>Count: {{ count }}</p>
        <p>Double: {{ doubleCount }}</p>
        <button @click="increment">Increment</button>

        <div>
            <p>User: {{ user.name }} ({{ user.age }} years old)</p>
        </div>
    </div>
</template>
```

#### Custom composable (reusable logic)

```typescript
// composables/useCounter.ts
import { ref, computed } from 'vue';

export function useCounter(initialValue = 0) {
  const count = ref(initialValue);
  const doubled = computed(() => count.value * 2);

  function increment() {
    count.value++;
  }

  function decrement() {
    count.value--;
  }

  function reset() {
    count.value = initialValue;
  }

  return {
    count,
    doubled,
    increment,
    decrement,
    reset
  };
}

// Usage in a component
<script setup>
import { useCounter } from '@/composables/useCounter';

const { count, doubled, increment, decrement, reset } = useCounter(10);
</script>

<template>
  <div>
    <p>Count: {{ count }}</p>
    <p>Doubled: {{ doubled }}</p>
    <button @click="increment">+</button>
    <button @click="decrement">-</button>
    <button @click="reset">Reset</button>
  </div>
</template>
```

#### Watch and watchEffect for reactivity

```vue
<script setup>
import { ref, watch, watchEffect } from "vue";

const searchQuery = ref("");
const results = ref([]);
const isLoading = ref(false);

// Watch with a specific source
watch(searchQuery, async (newQuery, oldQuery) => {
    if (newQuery.length > 2) {
        isLoading.value = true;
        // Simulated API search
        await new Promise((resolve) => setTimeout(resolve, 500));
        results.value = [`Result for "${newQuery}"`];
        isLoading.value = false;
    }
});

// Watch multiple sources
const firstName = ref("John");
const lastName = ref("Doe");

watch([firstName, lastName], ([newFirst, newLast]) => {
    console.log(`Full name: ${newFirst} ${newLast}`);
});

// watchEffect runs immediately and tracks its dependencies
watchEffect(() => {
    console.log(`Current query: ${searchQuery.value}`);
    // Automatically re-run when searchQuery changes
});

// Watch with advanced options
watch(searchQuery, (newVal) => console.log("Changed:", newVal), { deep: true, immediate: true });
</script>

<template>
    <div>
        <input v-model="searchQuery" placeholder="Search..." />
        <p v-if="isLoading">Loading...</p>
        <ul>
            <li v-for="result in results" :key="result">{{ result }}</li>
        </ul>
    </div>
</template>
```

#### Custom directive

```typescript
// directives/vFocus.ts
import type { Directive } from 'vue';

// Directive to auto-focus an input
export const vFocus: Directive = {
  mounted(el) {
    el.focus();
  }
};

// Directive with arguments and modifiers
export const vColor: Directive<HTMLElement, string> = {
  mounted(el, binding) {
    el.style.color = binding.value;
  },
  updated(el, binding) {
    el.style.color = binding.value;
  }
};

// Usage in a component
<script setup>
import { ref } from 'vue';
import { vFocus, vColor } from '@/directives';

const inputValue = ref('');
const textColor = ref('blue');
</script>

<template>
  <div>
    <!-- Auto-focus on creation -->
    <input v-focus v-model="inputValue" />

    <!-- Dynamic color -->
    <p v-color="textColor">Colored text</p>

    <button @click="textColor = 'red'">Red</button>
    <button @click="textColor = 'green'">Green</button>
  </div>
</template>
```

#### Teleport for modals and overlays

```vue
<script setup>
import { ref } from "vue";

const isModalOpen = ref(false);

function openModal() {
    isModalOpen.value = true;
}

function closeModal() {
    isModalOpen.value = false;
}
</script>

<template>
    <div>
        <button @click="openModal">Open Modal</button>

        <!-- Teleport to <body> to avoid z-index issues -->
        <Teleport to="body">
            <div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
                <div class="modal-content" @click.stop>
                    <h2>Modal Title</h2>
                    <p>Modal content</p>
                    <button @click="closeModal">Close</button>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<style scoped>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    padding: 2rem;
    border-radius: 8px;
    max-width: 500px;
}
</style>
```

## Advantages {#advantages}

### Why choose Vue.js?

- **Gentle learning curve:** Vue is designed to be accessible to beginners while staying powerful for experts. The documentation is exceptional, clear, and translated into several languages. Developers can get started quickly and progress naturally toward advanced concepts.

- **Progressive framework:** Vue can be adopted incrementally. Start by adding Vue to an existing page with a simple script tag, then move up to a full SPA with build tools. This flexibility allows adoption without a complete rewrite.

- **Intuitive reactivity system:** Vue's reactivity system (ref, reactive) is simple to understand and performant. Data changes propagate automatically to the template without boilerplate code. The Composition API offers elegant reusable logic.

- **Single File Components:** The .vue format groups the template, script and styles in a single file, making the code easier to understand and maintain. Scoped styles avoid CSS conflicts without complex configuration.

- **Excellent documentation:** Vue's documentation is regularly cited as the best among JavaScript frameworks. Detailed guides, practical examples, and translations into 12+ languages make Vue accessible worldwide.

- **Mature and consistent ecosystem:** Official solutions for routing (Vue Router), state management (Pinia), SSR (Nuxt), build tooling (Vite), and testing. This consistent ecosystem reduces "JavaScript fatigue" and simplifies architectural decisions.

- **Optimal performance:** Optimized Virtual DOM, compiler hints, and the Composition API enable excellent performance. Vue 3 has a minimal bundle size (~10KB gzipped) and rendering times that compete with Svelte and Solid.

- **Active and welcoming community:** Active worldwide community, particularly strong in Asia. Responsive Discord support, abundant community plugins and components, and regular events (VueConf).

## Trends {#trends}

### Trends and evolutions of Vue.js

#### Composition API becoming the standard

The Composition API introduced in Vue 3 has become the recommended way to write Vue components. It offers better code organization, logic reuse through composables, and superior TypeScript support. In 2025, the majority of new projects and libraries use `<script setup>` as the default syntax, gradually replacing the legacy Options API.

#### Vapor Mode: experimental optimized compilation

Vapor Mode is a new experimental compilation mode for Vue that eliminates the Virtual DOM and compiles components directly into optimal DOM operations, similar to Svelte. This approach promises even better performance and a 50% smaller bundle size. Although still in development, Vapor Mode represents the future of Vue performance.

#### Improved TypeScript support

Vue 3 has considerably improved TypeScript support with automatically generated types, better inference, and IDE integration (Volar). Vue projects increasingly use TypeScript by default, and the ecosystem offers excellent typings. Volar replaces Vetur as the official VS Code extension with full type checking.

#### Vite as the build standard

Vite, created by Evan You, has become the standard build tool for Vue, replacing Vue CLI. Vite's instant HMR and fast build times are transforming the developer experience. Most official templates and community projects now use Vite, and Vue CLI is in maintenance mode.

#### Growing enterprise adoption

Vue is gaining ground in companies, particularly in Europe and Asia. Companies such as Alibaba, Xiaomi, Adobe, and GitLab use Vue in production. The maturity of Vue 3, the stable ecosystem, and long-term support strengthen companies' confidence for mission-critical projects.

## Conclusion {#conclusion}

### Vue.js: the progressive framework for everyone

Vue.js has established itself as a solid and well-loved alternative in the JavaScript ecosystem. Its progressive philosophy, its gentle learning curve, and its mature ecosystem make it an excellent choice for projects of all sizes, from quick prototypes to complex enterprise applications.

The future of Vue looks promising, with continuous innovations such as Vapor Mode, constant performance improvements, and growing adoption in the professional world. For developers looking for a framework that balances power and simplicity, with a welcoming community and exceptional documentation, Vue.js is a sound choice in 2025.

## Resources {#resources}

### To learn

- [Official Vue.js documentation](https://vuejs.org/)
- [Vue Mastery](https://www.vuemastery.com/) - Quality video courses
- [Vue School](https://vueschool.io/) - Learning platform
- [Awesome Vue](https://github.com/vuejs/awesome-vue) - List of resources
- [Vue.js Blog](https://blog.vuejs.org/)
- [Vue.js Challenges](https://vuejs-challenges.netlify.app/)

## Sources {#sources}

### Bibliography

#### Official documentation

- [Vue.js Official Documentation](https://vuejs.org/)
- [Vue.js Guide](https://vuejs.org/guide/)
- [Vue.js API Reference](https://vuejs.org/api/)
- [Vue.js Blog](https://blog.vuejs.org/)
- [Vue.js GitHub Repository](https://github.com/vuejs/core)
- [Vue.js RFC (Request for Comments)](https://github.com/vuejs/rfcs)

#### Alternatives and comparisons

- [React Framework](https://react.dev/)
- [Angular Framework](https://angular.io/)
- [Svelte Framework](https://svelte.dev/)
- [Solid.js Framework](https://www.solidjs.com/)
- [Preact - Lightweight React Alternative](https://preactjs.com/)
- [Vue vs React Comparison](https://vuejs.org/guide/extras/composition-api-faq.html)
- [State of JS - Framework Rankings](https://stateofjs.com/)

#### Official ecosystem

- [Vite - Next Generation Frontend Tooling](https://vitejs.dev/)
- [Vue Router](https://router.vuejs.org/)
- [Pinia - State Management](https://pinia.vuejs.org/)
- [VueUse - Composition Utilities](https://vueuse.org/)
- [Nuxt.js - Vue Framework](https://nuxt.com/)
- [VitePress - Static Site Generator](https://vitepress.dev/)
- [Vitest - Unit Test Framework](https://vitest.dev/)

#### UI Libraries and ecosystem

- [Vuetify - Material Design Components](https://vuetifyjs.com/)
- [Element Plus - Enterprise Components](https://element-plus.org/)
- [Naive UI - Modern Component Library](https://www.naiveui.com/)
- [PrimeVue - Rich UI Components](https://primevue.org/)
- [Ant Design Vue](https://antdv.com/)
- [Quasar Framework](https://quasar.dev/)
- [Awesome Vue - Curated Resources](https://github.com/vuejs/awesome-vue)

#### Trends and evolution

- [Vue.js Roadmap](https://github.com/vuejs/core/blob/main/ROADMAP.md)
- [Vapor Mode Announcement](https://github.com/vuejs/core-vapor)
- [Volar - Vue Language Tools](https://github.com/vuejs/language-tools)
- [Vue.js Conf](https://vuejs.amsterdam/)
- [State of Vue.js](https://2024.stateofvue.com/)
