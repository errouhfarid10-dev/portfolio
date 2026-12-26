// En ligne (GitHub Pages), le contenu est un fichier. Sur le PC, il vient du serveur local.
export const REPO = import.meta.env.VITE_REPO;
export const BASE = import.meta.env.BASE_URL;
export const CONTENT_URL = REPO ? `${BASE}content.json` : '/api/content';
export const asset = (url) => (url.startsWith('/') ? BASE + url.slice(1) : url);
