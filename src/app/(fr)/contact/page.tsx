import { Contact } from "@/components/layout/contact";
import { Tabs } from "@/components/layout/tabs";

/**
 * Contact address of the French site: the home page with the contact dialog open on it.
 *
 * @returns The rendered contact page
 */
export default function ContactPage() {
    return (
        <Tabs locale="fr">
            <Contact />
        </Tabs>
    );
}
