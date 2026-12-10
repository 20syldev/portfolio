import { Tabs } from "@/components/layout/tabs";

/**
 * Parcours address of the French site, which opens the home page on its third tab.
 *
 * @returns The rendered home page
 */
export default function ParcoursPage() {
    return <Tabs locale="fr" />;
}
