import { createContext, useContext } from 'react';

const en = {
  skip: 'Skip to content', menu: 'Menu', close: 'Close',
  nav: { about: 'About', research: 'Research', impact: 'Impact', skills: 'Skills', publications: 'Publications', path: 'Path', contact: 'Contact' },
  heroCta: 'See the publications', heroContact: 'Write to me', portrait: 'Portrait of',
  thesis: 'Doctoral thesis', source: 'Citation figures:',
  researchTitle: 'Feeding the soil so the plant can hold on',
  simTitle: 'Turn the water down', simWater: 'Irrigation', simAdd: 'Add to the soil', simAmend: 'Slag and compost', simMicrobes: 'PGPR and AMF',
  simStates: ['Full irrigation. Leaves stay turgid and stomata stay open.', 'Mild deficit. Stomata begin to close to save water.', 'Moderate deficit. Leaves lose turgor and photosynthesis slows.', 'Severe deficit. The plant wilts and growth stops.'],
  simNote: 'Illustration, not measured data. ETc is the water a well-watered crop would use; the field trials compare 100% and 30%. PGPR: growth-promoting bacteria. AMF: mycorrhizal fungi.',
  impactTitle: 'From research to the farmer’s field', impactLead: 'I bring university research, company R&D and farmers closer together.', partnersTitle: 'Universities and partners',
  skillsTitle: 'What I measure, from canopy to root', skillsHint: 'Pick a part of the plant.',
  zones: {
    ciel: ['Above the crop', 'Drones and flux towers see the whole field at once.'],
    feuille: ['Leaf', 'Where light becomes sugar, and where stress shows first.'],
    tige: ['Stem and water', 'Water climbs from the root to the leaf under tension.'],
    racine: ['Root', 'Fungi and bacteria extend what the root can reach.'],
    sol: ['Soil', 'Fertility, structure and water start here.'],
    donnees: ['Data', 'From raw readings to maps and statistics.'],
  },
  pubTitle: 'Publications', pubLead: (n) => `${n} publications, linked by crop and by theme.`,
  chartCites: 'Citations received', chartPubs: 'Publications', perYear: 'per year',
  mapTitle: 'How the work connects', mapHint: 'Choose a crop or a theme to filter the list below. Larger dots have more citations.',
  crops: 'Crops', themes: 'Themes', mapAlt: 'Map linking each publication to its crops and themes. The same information is in the list below.',
  search: 'Search titles, authors, journals', sort: 'Sort', recent: 'Most recent', cited: 'Most cited', all: 'All types',
  types: { article: 'Journal article', chapter: 'Book chapter', proceedings: 'Proceedings' },
  cites: (n) => `${n} citation${n === 1 ? '' : 's'}`, showAll: (n) => `Show all ${n}`, showLess: 'Show fewer', results: (n) => `${n} result${n === 1 ? '' : 's'}`,
  none: 'No publication matches. Clear the filters to see everything.', clear: 'Clear filters', open: 'Open the publication',
  pathTitle: 'From Amizmiz to Sonora, and back to Marrakesh', study: 'Studies', field: 'Field', work: 'Position', now: 'today', prev: 'Previous step', next: 'Next step', months: (n) => `${n} months`,
  talksTitle: 'Conferences', extrasTitle: 'Beyond the lab',
  contactTitle: 'Working on drought, soils or crops?', contactText: 'I am happy to talk about a trial, a dataset or a joint project.', whatsapp: 'Chat on WhatsApp', shareTitle: 'Share this portfolio', shareCopy: 'Copy the message', shareCopied: 'Message copied', shareFail: 'Select the message to copy it', copy: 'Copy the address', copied: 'Address copied', copyFail: 'Select the address to copy it',
  loading: 'Loading', failed: 'The content could not be loaded. Check that the server is running, then reload the page.', reload: 'Reload',
};

const fr = {
  skip: 'Aller au contenu', menu: 'Menu', close: 'Fermer',
  nav: { about: 'À propos', research: 'Recherche', impact: 'Impact', skills: 'Compétences', publications: 'Publications', path: 'Parcours', contact: 'Contact' },
  heroCta: 'Voir les publications', heroContact: 'M’écrire', portrait: 'Portrait de',
  thesis: 'Thèse de doctorat', source: 'Chiffres de citations :',
  researchTitle: 'Nourrir le sol pour que la plante tienne',
  simTitle: 'Baissez l’arrosage', simWater: 'Irrigation', simAdd: 'Ajoutez au sol', simAmend: 'Laitier et compost', simMicrobes: 'PGPR et AMF',
  simStates: ['Irrigation complète. Les feuilles restent turgescentes, les stomates ouverts.', 'Déficit léger. Les stomates commencent à se fermer pour garder l’eau.', 'Déficit modéré. Les feuilles perdent leur turgescence, la photosynthèse ralentit.', 'Déficit sévère. La plante flétrit et la croissance s’arrête.'],
  simNote: 'Illustration, pas des données mesurées. L’ETc est l’eau qu’utiliserait une culture bien arrosée ; les essais au champ comparent 100 % et 30 %. PGPR : bactéries bénéfiques. AMF : champignons mycorhiziens.',
  impactTitle: 'De la recherche au champ de l’agriculteur', impactLead: 'Je rapproche la recherche universitaire, la R&D des entreprises et les agriculteurs.', partnersTitle: 'Universités et partenaires',
  skillsTitle: 'Ce que je mesure, de la canopée à la racine', skillsHint: 'Choisissez une partie de la plante.',
  zones: {
    ciel: ['Au-dessus de la culture', 'Drones et tours à flux voient toute la parcelle d’un coup.'],
    feuille: ['Feuille', 'La lumière y devient sucre, et le stress s’y voit en premier.'],
    tige: ['Tige et eau', 'L’eau monte de la racine à la feuille, sous tension.'],
    racine: ['Racine', 'Champignons et bactéries prolongent la portée de la racine.'],
    sol: ['Sol', 'La fertilité, la structure et l’eau commencent ici.'],
    donnees: ['Données', 'Des mesures brutes aux cartes et aux statistiques.'],
  },
  pubTitle: 'Publications', pubLead: (n) => `${n} publications, reliées par culture et par thème.`,
  chartCites: 'Citations reçues', chartPubs: 'Publications', perYear: 'par an',
  mapTitle: 'Comment les travaux se relient', mapHint: 'Choisissez une culture ou un thème pour filtrer la liste. Un point plus gros a plus de citations.',
  crops: 'Cultures', themes: 'Thèmes', mapAlt: 'Carte reliant chaque publication à ses cultures et à ses thèmes. Les mêmes informations sont dans la liste ci-dessous.',
  search: 'Chercher un titre, un auteur, une revue', sort: 'Tri', recent: 'Plus récentes', cited: 'Plus citées', all: 'Tous les types',
  types: { article: 'Article de revue', chapter: 'Chapitre de livre', proceedings: 'Actes de congrès' },
  cites: (n) => `${n} citation${n < 2 ? '' : 's'}`, showAll: (n) => `Voir les ${n}`, showLess: 'Voir moins', results: (n) => `${n} résultat${n < 2 ? '' : 's'}`,
  none: 'Aucune publication ne correspond. Effacez les filtres pour tout revoir.', clear: 'Effacer les filtres', open: 'Ouvrir la publication',
  pathTitle: 'D’Amizmiz à Sonora, et retour à Marrakech', study: 'Études', field: 'Terrain', work: 'Poste', now: 'aujourd’hui', prev: 'Étape précédente', next: 'Étape suivante', months: (n) => `${n} mois`,
  talksTitle: 'Congrès', extrasTitle: 'En dehors du labo',
  contactTitle: 'Vous travaillez sur la sécheresse, les sols ou les cultures ?', contactText: 'Je parle volontiers d’un essai, d’un jeu de données ou d’un projet commun.', whatsapp: 'Écrire sur WhatsApp', shareTitle: 'Partager ce portfolio', shareCopy: 'Copier le message', shareCopied: 'Message copié', shareFail: 'Sélectionnez le message pour le copier', copy: 'Copier l’adresse', copied: 'Adresse copiée', copyFail: 'Sélectionnez l’adresse pour la copier',
  loading: 'Chargement', failed: 'Le contenu n’a pas pu être chargé. Vérifiez que le serveur est lancé, puis rechargez la page.', reload: 'Recharger',
};

// Espaces insecables avant : ; ? ! % en francais.
export const typo = (s) => s.replace(/ ([:;?!%])/g, '\u00a0$1');
const typoAll = (v) => (typeof v === 'string' ? typo(v) : typeof v === 'function' ? (n) => typo(v(n)) : Array.isArray(v) ? v.map(typoAll) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typoAll(x)])));
export const dict = { en, fr: typoAll(fr) };
export const LangContext = createContext({ lang: 'en', t: en, l: (x) => x?.en ?? '' });
export const useLang = () => useContext(LangContext);
