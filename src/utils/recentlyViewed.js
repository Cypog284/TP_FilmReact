const KEY = "recent_movies_v1";
const MAX = 6;

export function getRecentlyViewed() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function pushRecentlyViewed(movie) {
  if (!movie?.id) return;

  const minimal = {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    vote_average: movie.vote_average,
    release_date: movie.release_date,
  };

  const current = getRecentlyViewed();
  const next = [minimal, ...current.filter((m) => m.id !== minimal.id)].slice(0, MAX);

  localStorage.setItem(KEY, JSON.stringify(next));

  // Permet de refresh MovieList sans recharger la page
  window.dispatchEvent(new Event("recentlyViewedUpdated"));
}
