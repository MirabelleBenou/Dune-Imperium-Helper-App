// Lot v0.1 — les adresses que l'utilisateur ouvre d'un toucher, jamais demandées par l'application.
// C'est le seul endroit du code servi où une adresse extérieure apparaît ; « #page=<n> » s'ajoute au moment du lien
// vers un livret.
// Lot v0.4 — `code` et `fans` sont les deux liens de « Droits et sources » : les livrets, eux, ont leur langue pour clé
// (Lot v0.7 — précédée de « ix_ » pour ceux de l'extension ; Lot v0.9 — de « immortality_ » pour ceux d'Immortalité ;
// Lot v0.11 — de « bloodlines_ » pour ceux de Lignées).
export const LIENS = {
  fr: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/FR_DUNE_IMPERIUM_Rules_2021_5_4.pdf',
  en: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/DUNE_IMPERIUM_Rules_2020_10_26.pdf',
  // Lot v0.7 — le livret de l'extension L'Avènement d'Ix.
  ix_fr: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/FR_DUNE_IMPERIUM_RISE_OF_IX_Rulebook_22-2-11.pdf',
  ix_en: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/DUNE_IMPERIUM_RISE_OF_IX_Rulebook_22-2-11.pdf',
  // Lot v0.9 — le livret de l'extension Immortalité.
  immortality_fr: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/FR_DUNE_IMPERIUM_IMMORTALITY_Rulebook.pdf',
  immortality_en: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/DUNE_IMPERIUM_IMMORTALITY_Rulebook.pdf',
  // Lot v0.11 — le livret de l'extension Lignées.
  bloodlines_fr: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/FR_DUNE_IMPERIUM_BLOODLINES_Rulebook_v2.pdf',
  bloodlines_en: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/DUNE_IMPERIUM_BLOODLINES_Rulebook.pdf',
  code: 'https://github.com/MirabelleBenou/Dune-Imperium-Helper-App',
  fans: 'https://direwolfdigital.com/fan-art-policy',
};
