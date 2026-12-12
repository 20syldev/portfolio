import enAchievements from "@/messages/en/achievements.json";
import enArticles from "@/messages/en/articles.json";
import enCommon from "@/messages/en/common.json";
import enContact from "@/messages/en/contact.json";
import enContributions from "@/messages/en/contributions.json";
import enCv from "@/messages/en/cv.json";
import enDetail from "@/messages/en/detail.json";
import enDialogs from "@/messages/en/dialogs.json";
import enFooter from "@/messages/en/footer.json";
import enHelp from "@/messages/en/help.json";
import enHero from "@/messages/en/hero.json";
import enHome from "@/messages/en/home.json";
import enLegal from "@/messages/en/legal.json";
import enMeta from "@/messages/en/meta.json";
import enNav from "@/messages/en/nav.json";
import enNotfound from "@/messages/en/notfound.json";
import enPalette from "@/messages/en/palette.json";
import enParcours from "@/messages/en/parcours.json";
import enPrivacy from "@/messages/en/privacy.json";
import enProfile from "@/messages/en/profile.json";
import enProjects from "@/messages/en/projects.json";
import enRepositories from "@/messages/en/repositories.json";
import enStats from "@/messages/en/stats.json";
import enWatch from "@/messages/en/watch.json";
import frAchievements from "@/messages/fr/achievements.json";
import frArticles from "@/messages/fr/articles.json";
import frCommon from "@/messages/fr/common.json";
import frContact from "@/messages/fr/contact.json";
import frContributions from "@/messages/fr/contributions.json";
import frCv from "@/messages/fr/cv.json";
import frDetail from "@/messages/fr/detail.json";
import frDialogs from "@/messages/fr/dialogs.json";
import frFooter from "@/messages/fr/footer.json";
import frHelp from "@/messages/fr/help.json";
import frHero from "@/messages/fr/hero.json";
import frHome from "@/messages/fr/home.json";
import frLegal from "@/messages/fr/legal.json";
import frMeta from "@/messages/fr/meta.json";
import frNav from "@/messages/fr/nav.json";
import frNotfound from "@/messages/fr/notfound.json";
import frPalette from "@/messages/fr/palette.json";
import frParcours from "@/messages/fr/parcours.json";
import frPrivacy from "@/messages/fr/privacy.json";
import frProfile from "@/messages/fr/profile.json";
import frProjects from "@/messages/fr/projects.json";
import frRepositories from "@/messages/fr/repositories.json";
import frStats from "@/messages/fr/stats.json";
import frWatch from "@/messages/fr/watch.json";

const fr = {
    achievements: frAchievements,
    articles: frArticles,
    contributions: frContributions,
    legal: frLegal,
    privacy: frPrivacy,
    stats: frStats,
    watch: frWatch,
    common: frCommon,
    contact: frContact,
    cv: frCv,
    detail: frDetail,
    dialogs: frDialogs,
    footer: frFooter,
    help: frHelp,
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
    articles: enArticles,
    contributions: enContributions,
    legal: enLegal,
    privacy: enPrivacy,
    stats: enStats,
    watch: enWatch,
    common: enCommon,
    contact: enContact,
    cv: enCv,
    detail: enDetail,
    dialogs: enDialogs,
    footer: enFooter,
    help: enHelp,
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
