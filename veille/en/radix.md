---
description: Accessible, unstyled UI components for React
keywords:
    - Radix UI
    - React
    - UI
    - Components
    - Accessibility
---

## About Radix UI {#about}

Radix UI is a library of low-level, unstyled, accessible React components. Developed by the team behind Modulz and Stitches, Radix UI provides the foundations for building high-quality design systems.

### Philosophy

- **Accessibility first:** All components follow the WAI-ARIA standards
- **Unstyled:** Bring your own CSS, Tailwind, CSS-in-JS, etc.
- **Open and modular:** Each component is an independent npm package
- **Developer experience:** Intuitive API and comprehensive documentation

### Popular components

- **Dialog / Modal:** Accessible dialog boxes
- **Dropdown Menu:** Dropdown menus with keyboard navigation
- **Tooltip:** Accessible tooltips
- **Select:** Customizable selects
- **Accordion:** Expandable panels
- **Tabs:** Tab-based navigation

## Why Radix UI? {#why}

### An alternative to UI kits

Unlike libraries such as Material-UI or Ant Design that impose a style, Radix UI gives you full control over the appearance while handling the complex logic and accessibility.

### Used by

Radix UI is used by many popular open source projects such as shadcn/ui, which is itself built on Radix UI and Tailwind CSS.

### Integration with Tailwind

Radix UI integrates seamlessly with Tailwind CSS, making it possible to quickly build modern, accessible interfaces.

## Comparison {#comparison}

### Radix UI vs headless/accessible alternatives

**Headless UI:** Unstyled component library developed by Tailwind Labs. Headless UI shares Radix UI's philosophy with a similar approach. Headless UI offers fewer components than Radix (about 10 vs 30+), but native integration with Tailwind CSS. Radix UI offers a more granular and modular API, with each component published as an independent npm package.

**Reach UI:** Pioneering library of accessible React components by Ryan Florence. Reach UI is more opinionated than Radix UI, with default styles and less customization flexibility. Reach UI inspired Radix UI but is now less actively maintained. Radix UI offers a more modern API and a richer ecosystem.

**React Aria:** Collection of accessibility hooks by Adobe offering very fine-grained control over component behavior. React Aria is lower level than Radix UI, requiring more code to assemble a complete component. Excellent for very specific use cases, but Radix UI offers a better DX for most projects with ready-to-use components.

**Ariakit:** Accessible React toolkit similar to Radix UI with excellent WAI-ARIA support. Ariakit offers a slightly different API with a more hook-based approach. Both libraries are excellent; the choice depends on API preferences. Radix UI has a larger ecosystem with shadcn/ui and other solutions built on top of it.

**Chakra UI headless:** Chakra UI now offers a headless version that separates logic from styles. However, Chakra remains more opinionated than Radix UI even in its headless version, with a built-in theming architecture. Radix UI offers complete freedom without an imposed theme system.

## Ecosystem {#ecosystem}

### The Radix UI ecosystem in 2025

#### Styling solutions

- **Tailwind CSS:** The most popular integration with Radix UI. Tailwind utility classes allow fast, responsive styling. The Radix + Tailwind combination has become a standard in the React ecosystem.
- **Stitches:** CSS-in-JS library developed by the Radix team, offering variants, responsive styles, and theming with excellent DX and performance.
- **CSS Modules:** Classic approach that works perfectly with Radix UI for scoped styles without runtime overhead.
- **Vanilla Extract:** Zero-runtime CSS-in-TypeScript with excellent type safety, elegantly integrated with Radix UI.
- **Styled Components / Emotion:** Traditional CSS-in-JS compatible with Radix UI, although less used today in favor of zero-runtime solutions.

#### Prebuilt component collections

- **shadcn/ui:** Collection of copy-paste components based on Radix UI + Tailwind CSS. Having become extremely popular (100k+ GitHub stars), shadcn/ui offers beautifully designed, accessible, ready-to-use components. Not an npm library but components to copy into your project for complete customization.
- **Park UI:** Modern design system based on Radix UI with built-in variants and theming, an alternative to shadcn/ui with a more structured approach.
- **Radix Themes:** Official Radix solution providing styled components built on top of Radix Primitives, for a quick start without configuration.

#### Form libraries and validation

- **React Hook Form:** High-performance form library with excellent Radix UI integration for custom components (Select, RadioGroup, Checkbox).
- **Formik:** Mature alternative to React Hook Form, works well with Radix UI although more verbose.
- **Zod:** TypeScript-first schema validation, a perfect combo with React Hook Form and Radix UI for type-safe, validated forms.
- **Yup:** Popular schema validation alternative, compatible with the Radix UI ecosystem.

#### Animation and transitions

- **Framer Motion:** Powerful animation library with excellent Radix UI integration to animate Dialog, Tooltip, Dropdown, etc.
- **React Spring:** Alternative to Framer Motion with a physics-based approach, compatible with Radix UI.
- **Auto Animate:** Minimalist automatic animations for lists and layouts, works seamlessly with Radix UI.

## Examples {#examples}

### Practical examples with Radix UI

#### Accessible Dialog with Tailwind CSS

```tsx
import * as Dialog from "@radix-ui/react-dialog";

function MyDialog() {
    return (
        <Dialog.Root>
            <Dialog.Trigger asChild>
                <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                    Open Dialog
                </button>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                    <Dialog.Title className="text-xl font-bold mb-4">Dialog title</Dialog.Title>
                    <Dialog.Description className="text-gray-600 mb-4">
                        Description of the dialog content for accessibility.
                    </Dialog.Description>

                    <div className="mt-4">
                        <p>Dialog content...</p>
                    </div>

                    <div className="mt-6 flex justify-end gap-2">
                        <Dialog.Close asChild>
                            <button className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                                Cancel
                            </button>
                        </Dialog.Close>
                        <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                            Confirm
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
```

#### Dropdown Menu with keyboard navigation

```tsx
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { HamburgerMenuIcon, DotFilledIcon } from "@radix-ui/react-icons";

function MyDropdownMenu() {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button className="p-2 rounded hover:bg-gray-100">
                    <HamburgerMenuIcon />
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content className="min-w-[220px] bg-white rounded shadow-lg p-1">
                    <DropdownMenu.Item className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer">
                        New file
                    </DropdownMenu.Item>
                    <DropdownMenu.Item className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer">
                        Open...
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />

                    <DropdownMenu.Sub>
                        <DropdownMenu.SubTrigger className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer">
                            Share →
                        </DropdownMenu.SubTrigger>
                        <DropdownMenu.Portal>
                            <DropdownMenu.SubContent className="min-w-[220px] bg-white rounded shadow-lg p-1">
                                <DropdownMenu.Item className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer">
                                    Email
                                </DropdownMenu.Item>
                                <DropdownMenu.Item className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer">
                                    Copy link
                                </DropdownMenu.Item>
                            </DropdownMenu.SubContent>
                        </DropdownMenu.Portal>
                    </DropdownMenu.Sub>

                    <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />

                    <DropdownMenu.CheckboxItem
                        className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer flex items-center"
                        checked={true}
                    >
                        <DropdownMenu.ItemIndicator className="mr-2">
                            <DotFilledIcon />
                        </DropdownMenu.ItemIndicator>
                        Dark mode
                    </DropdownMenu.CheckboxItem>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
```

#### Accordion with controlled state

```tsx
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from "@radix-ui/react-icons";
import { useState } from "react";

function MyAccordion() {
    const [openItems, setOpenItems] = useState<string[]>(["item-1"]);

    return (
        <Accordion.Root
            type="multiple"
            value={openItems}
            onValueChange={setOpenItems}
            className="w-full max-w-md"
        >
            <Accordion.Item value="item-1" className="border-b">
                <Accordion.Header>
                    <Accordion.Trigger className="w-full flex justify-between items-center py-4 hover:underline">
                        <span>Section 1</span>
                        <ChevronDownIcon className="transition-transform" />
                    </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="pb-4 text-gray-600">
                    Content of the first section with detailed information.
                </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item value="item-2" className="border-b">
                <Accordion.Header>
                    <Accordion.Trigger className="w-full flex justify-between items-center py-4 hover:underline">
                        <span>Section 2</span>
                        <ChevronDownIcon className="transition-transform" />
                    </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="pb-4 text-gray-600">
                    Content of the second section.
                </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item value="item-3" className="border-b">
                <Accordion.Header>
                    <Accordion.Trigger className="w-full flex justify-between items-center py-4 hover:underline">
                        <span>Section 3</span>
                        <ChevronDownIcon className="transition-transform" />
                    </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="pb-4 text-gray-600">
                    Content of the third section.
                </Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}
```

#### Tooltip with custom positioning

```tsx
import * as Tooltip from "@radix-ui/react-tooltip";

function MyTooltip() {
    return (
        <Tooltip.Provider delayDuration={300}>
            <Tooltip.Root>
                <Tooltip.Trigger asChild>
                    <button className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                        Hover me
                    </button>
                </Tooltip.Trigger>

                <Tooltip.Portal>
                    <Tooltip.Content
                        className="bg-gray-900 text-white px-3 py-2 rounded text-sm shadow-lg max-w-xs"
                        sideOffset={5}
                        side="top"
                    >
                        This is an accessible tooltip with automatic positioning and full keyboard
                        support.
                        <Tooltip.Arrow className="fill-gray-900" />
                    </Tooltip.Content>
                </Tooltip.Portal>
            </Tooltip.Root>
        </Tooltip.Provider>
    );
}
```

#### Form with Select and validation

```tsx
import * as Select from "@radix-ui/react-select";
import { CheckIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
    country: z.string().min(1, "Please select a country"),
    name: z.string().min(2, "Name required"),
});

type FormData = z.infer<typeof schema>;

function MyForm() {
    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    const onSubmit = (data: FormData) => {
        console.log("Form submitted:", data);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4">
            <div>
                <label className="block mb-1 font-medium">Name</label>
                <input
                    {...register("name")}
                    className="w-full px-3 py-2 border rounded"
                    placeholder="Your name"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div>
                <label className="block mb-1 font-medium">Country</label>
                <Select.Root onValueChange={(value) => setValue("country", value)}>
                    <Select.Trigger className="w-full px-3 py-2 border rounded flex justify-between items-center">
                        <Select.Value placeholder="Select a country" />
                        <Select.Icon>
                            <ChevronDownIcon />
                        </Select.Icon>
                    </Select.Trigger>

                    <Select.Portal>
                        <Select.Content className="bg-white rounded shadow-lg border">
                            <Select.Viewport className="p-1">
                                <Select.Item
                                    value="fr"
                                    className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer flex items-center"
                                >
                                    <Select.ItemText>France</Select.ItemText>
                                    <Select.ItemIndicator className="ml-auto">
                                        <CheckIcon />
                                    </Select.ItemIndicator>
                                </Select.Item>
                                <Select.Item
                                    value="us"
                                    className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer flex items-center"
                                >
                                    <Select.ItemText>United States</Select.ItemText>
                                    <Select.ItemIndicator className="ml-auto">
                                        <CheckIcon />
                                    </Select.ItemIndicator>
                                </Select.Item>
                                <Select.Item
                                    value="uk"
                                    className="px-3 py-2 outline-none hover:bg-gray-100 rounded cursor-pointer flex items-center"
                                >
                                    <Select.ItemText>United Kingdom</Select.ItemText>
                                    <Select.ItemIndicator className="ml-auto">
                                        <CheckIcon />
                                    </Select.ItemIndicator>
                                </Select.Item>
                            </Select.Viewport>
                        </Select.Content>
                    </Select.Portal>
                </Select.Root>
                {errors.country && (
                    <p className="text-red-500 text-sm mt-1">{errors.country.message}</p>
                )}
            </div>

            <button
                type="submit"
                className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
                Submit
            </button>
        </form>
    );
}
```

## Advantages {#advantages}

### Why choose Radix UI?

- **Built-in WAI-ARIA accessibility:** All Radix UI components follow the WAI-ARIA standards with full keyboard navigation, focus management, appropriate ARIA roles, and screen reader support. You get accessibility for free without specialized expertise.

- **Total design freedom:** Radix UI is completely unstyled, giving you 100% control over the appearance. Use Tailwind, CSS Modules, CSS-in-JS, or any styling solution without limitations. No CSS classes to override and no imposed styles.

- **Composable and intuitive API:** Radix components use a declarative API with sub-components (Dialog.Trigger, Dialog.Content) enabling flexible composition. The API is consistent across components, which makes it easier to learn.

- **Advanced keyboard handling:** Sophisticated built-in keyboard navigation: Tab, Escape, Arrow keys, Home/End, etc. The components intelligently handle focus trapping, focus restoration, and keyboard shortcuts according to best practices.

- **Optimized bundle size:** Each component is an independent npm package with perfect tree-shaking. Import only what you need. The components are lightweight with no heavy dependencies, unlike monolithic UI kits.

- **First-class TypeScript support:** Complete and accurate TypeScript types for all components. Excellent IntelliSense and type safety, compile-time error detection, and safe refactoring.

- **Rich ecosystem:** shadcn/ui, Park UI, and other solutions built on Radix UI. Perfect integration with React Hook Form, Framer Motion, and the modern React ecosystem. Comprehensive documentation with interactive examples.

## Trends {#trends}

### Radix UI trends and developments

#### The headless UI pattern goes mainstream

The headless UI pattern popularized by Radix UI became mainstream in 2025. Developers now favor headless libraries that provide the logic without imposed styles, rather than traditional UI kits. This trend reflects the need for unique, high-performing design systems that still maintain accessibility.

#### shadcn/ui as the adoption driver

shadcn/ui exploded in popularity (100k+ GitHub stars) and became the main driver of Radix UI adoption. shadcn/ui's copy-paste approach lets developers have beautiful, accessible components while keeping full control. This "components as code" rather than "components as dependency" approach is transforming the ecosystem.

#### Foundation for enterprise design systems

Companies are adopting Radix UI as the foundation of their custom design systems. Radix handles the complexity of accessibility and interaction, allowing design teams to focus on visual identity. Major companies are building their design systems on Radix UI.

#### React Server Components integration

Radix UI is evolving to support the React Server Components of the Next.js App Router. Interactive components (Dialog, Dropdown) work as Client Components while wrappers can be Server Components. This compatibility ensures Radix UI remains relevant in the modern React architecture.

## Conclusion {#conclusion}

### Radix UI: accessible primitives for modern design systems

Radix UI has established itself as the go-to solution for building accessible UI components with a custom design. By providing robust, accessible, and unstyled primitives, Radix UI lets teams create unique interfaces without sacrificing accessibility or reinventing the wheel.

The future of Radix UI looks promising, with the continued evolution of its components, adaptation to new React patterns (Server Components), and the expansion of its ecosystem. For teams looking to build a custom design system with built-in accessibility, Radix UI is the optimal choice in 2025.

## Resources {#resources}

### Getting started

- [Official Radix UI documentation](https://www.radix-ui.com/primitives/docs/overview/introduction)
- [Radix UI Themes](https://www.radix-ui.com/themes/docs/overview/getting-started)
- [shadcn/ui](https://ui.shadcn.com/) - Components based on Radix UI
- [GitHub Radix UI](https://github.com/radix-ui/primitives)
- [Radix UI Icons](https://www.radix-ui.com/icons)

## Sources {#sources}

### Bibliographic references

#### Official documentation

- [Radix UI Primitives Documentation](https://www.radix-ui.com/primitives)
- [Radix UI Themes](https://www.radix-ui.com/themes)
- [Radix UI GitHub](https://github.com/radix-ui/primitives)
- [Radix UI Colors](https://www.radix-ui.com/colors)
- [Radix UI Icons Library](https://www.radix-ui.com/icons)
- [Stitches CSS-in-JS](https://stitches.dev/)

#### Headless/accessible alternatives

- [Headless UI by Tailwind Labs](https://headlessui.com/)
- [Reach UI](https://reach.tech/)
- [React Aria by Adobe](https://react-spectrum.adobe.com/react-aria/)
- [Ariakit Toolkit](https://ariakit.org/)
- [Chakra UI - Headless](https://chakra-ui.com/)
- [Accessibility Guidelines - WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/)

#### Ecosystem and collections

- [shadcn/ui Component Collection](https://ui.shadcn.com/)
- [Park UI Design System](https://park-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Stitches CSS-in-JS](https://stitches.dev/)
- [Vanilla Extract](https://vanilla-extract.style/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)
- [Framer Motion](https://www.framer.com/motion/)

#### Accessibility resources

- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [WebAIM Resources](https://webaim.org/)
- [A11y Project](https://www.a11yproject.com/)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
