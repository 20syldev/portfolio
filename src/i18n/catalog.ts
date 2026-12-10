import enFooter from "@/messages/en/footer.json";
import frFooter from "@/messages/fr/footer.json";

const fr = {
    footer: frFooter,
};

export type Namespace = keyof typeof fr;

export type Dictionary<N extends Namespace> = Record<keyof (typeof fr)[N], string>;

const en: { [N in Namespace]: Dictionary<N> } = {
    footer: enFooter,
};

export const catalog = { fr, en };
