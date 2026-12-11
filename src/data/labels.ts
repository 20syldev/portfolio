/**
 * English text of the labels that the API sends as French sentences instead of versions.
 * It is read by the English pages when the API has no `label_en` for a project, and keyed by
 * the French label, so a label that changes in the API falls back to its French text instead of
 * showing an outdated English one.
 */
export const englishLabels: Record<string, string> = {
    "Développement terminé": "Development finished",
    "En ligne": "Online",
    "Remplacé par HYOAI": "Replaced by HYOAI",
    "Utilisé tous les jours en interne": "Used every day internally",
    Terminé: "Finished",
};
