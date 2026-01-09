const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
export const IMG_BASE = "https://image.tmdb.org/t/p/w500";

async function fetchJson(path, params = {}) {
  if (!API_KEY) throw new Error("Clé API TMDb manquante");

  const url = new URL(BASE_URL + path);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "fr-FR");

  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") url.searchParams.set(k, v);
  });

  const res = await fetch(url);
  if (!res.ok) throw new Error("Erreur API TMDb");
  return res.json();
}

export const tmdb = {
  getMovies: (category = "popular", page = 1) =>
    fetchJson(`/movie/${category}`, { page }),

  searchMovies: (query, page = 1) =>
    fetchJson(`/search/movie`, { query, page, include_adult: "false" }),

  movieDetail: (id) => fetchJson(`/movie/${id}`),

  movieCredits: (id) => fetchJson(`/movie/${id}/credits`),

  movieSimilar: (id, page = 1) => fetchJson(`/movie/${id}/similar`, { page }),

  movieVideos: (id) => fetchJson(`/movie/${id}/videos`),
};

