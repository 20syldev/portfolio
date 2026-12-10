import enAchievements from "@/messages/en/achievements.json";
import enCommon from "@/messages/en/common.json";
import enContact from "@/messages/en/contact.json";
import enCv from "@/messages/en/cv.json";
import enDetail from "@/messages/en/detail.json";
import enDialogs from "@/messages/en/dialogs.json";
import enFooter from "@/messages/en/footer.json";
import enHero from "@/messages/en/hero.json";
import enHome from "@/messages/en/home.json";
import enMeta from "@/messages/en/meta.json";
import enNav from "@/messages/en/nav.json";
import enNotfound from "@/messages/en/notfound.json";
import enPalette from "@/messages/en/palette.json";
import enParcours from "@/messages/en/parcours.json";
import enProfile from "@/messages/en/profile.json";
import enProjects from "@/messages/en/projects.json";
import enRepositories from "@/messages/en/repositories.json";
import frAchievements from "@/messages/fr/achievements.json";
import frCommon from "@/messages/fr/common.json";
import frContact from "@/messages/fr/contact.json";
import frCv from "@/messages/fr/cv.json";
import frDetail from "@/messages/fr/detail.json";
import frDialogs from "@/messages/fr/dialogs.json";
import frFooter from "@/messages/fr/footer.json";
import frHero from "@/messages/fr/hero.json";
import frHome from "@/messages/fr/home.json";
import frMeta from "@/messages/fr/meta.json";
import frNav from "@/messages/fr/nav.json";
import frNotfound from "@/messages/fr/notfound.json";
import frPalette from "@/messages/fr/palette.json";
import frParcours from "@/messages/fr/parcours.json";
import frProfile from "@/messages/fr/profile.json";
import frProjects from "@/messages/fr/projects.json";
import frRepositories from "@/messages/fr/repositories.json";

const fr = {
    achievements: frAchievements,
    common: frCommon,
    contact: frContact,
    cv: frCv,
    detail: frDetail,
    dialogs: frDialogs,
    footer: frFooter,
    hero: frHero,
    home: frHome,
    meta: frMeta,
    nav: frNav,
    notfound: frNotfound,
    palette: frPalette,
    parcours: frParcours,
    profile: frProfile,
    projects: frProjects,
    repositories: frRepositories,
};

export type Namespace = keyof typeof fr;

export type Dictionary<N extends Namespace> = Record<keyof (typeof fr)[N], string>;

const en: { [N in Namespace]: Dictionary<N> } = {
    achievements: enAchievements,
    common: enCommon,
    contact: enContact,
    cv: enCv,
    detail: enDetail,
    dialogs: enDialogs,
    footer: enFooter,
    hero: enHero,
    home: enHome,
    meta: enMeta,
    nav: enNav,
    notfound: enNotfound,
    palette: enPalette,
    parcours: enParcours,
    profile: enProfile,
    projects: enProjects,
    repositories: enRepositories,
};

export const catalog = { fr, en };
