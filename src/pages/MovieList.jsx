import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { tmdb } from "../api/tmdb";
import MovieCard from "../components/MovieCard";
import { useDebounce } from "../hooks/useDebounce";
import { getRecentlyViewed } from "../utils/recentlyViewed";
import styles from "./MovieList.module.css";

const CATEGORIES = [
  { key: "popular", label: "Popular" },
  { key: "top_rated", label: "Top Rated" },
  { key: "now_playing", label: "Now Playing" },
  { key: "upcoming", label: "Upcoming" },
];

export default function MovieList() {
  const [category, setCategory] = useState("popular");
  const [page, setPage] = useState(1);

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 500);

  const [movies, setMovies] = useState([]);
  const [totalPages, setTotalPages] = useState(1);

  const [recent, setRecent] = useState(() => getRecentlyViewed());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isSearching = useMemo(
    () => debouncedQuery.trim().length > 0,
    [debouncedQuery]
  );

  // Refresh "récemment vus" quand MovieDetail push dans localStorage
  useEffect(() => {
    const refresh = () => setRecent(getRecentlyViewed());
    window.addEventListener("recentlyViewedUpdated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("recentlyViewedUpdated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Reset page quand catégorie ou recherche change
  useEffect(() => {
    setPage(1);
  }, [category, debouncedQuery]);

  // Chargement des films
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = isSearching
          ? await tmdb.searchMovies(debouncedQuery.trim(), page)
          : await tmdb.getMovies(category, page);

        if (cancelled) return;

        setMovies(data.results || []);
        setTotalPages(data.total_pages || 1);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("Erreur lors du chargement des films");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [category, page, debouncedQuery, isSearching]);

  if (loading) return <p>Chargement…</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Films</h1>

     {/* Récemment vus */}
<section className={styles.recentSection}>
  <div className={styles.recentHead}>
    <h2 className={styles.recentTitle}>Récemment vus</h2>

    <span className={styles.recentHint}>
      {recent.length === 0 ? "Ouvre un film (Détails) pour remplir la liste" : "Clique pour rouvrir"}
    </span>
  </div>

  {recent.length === 0 ? (
    <div className={styles.recentHint}>
      Astuce : clique sur “Détails” d’un film, puis reviens ici.
    </div>
  ) : (
    <div className={styles.recentRow}>
      {recent.map((m) => (
        <Link key={m.id} to={`/movie/${m.id}`} className={styles.recentItem}>
          <img
            src={m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : ""}
            alt={m.title}
            className={styles.recentImg}
          />
          <div className={styles.recentName}>{m.title}</div>
        </Link>
      ))}
    </div>
  )}
</section>


      {/* Toolbar */}
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un film…"
        />

        <div className={styles.categories}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
              disabled={isSearching}
              className={`${styles.categoryBtn} ${
                cat.key === category ? styles.categoryActive : ""
              }`}
              title={isSearching ? "Efface la recherche pour changer de catégorie" : ""}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className={styles.grid}>
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <button
          className={styles.pageBtn}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          Précédent
        </button>

        <span className={styles.pageInfo}>
          Page {page} / {Math.min(totalPages, 500)}
        </span>

        <button
          className={styles.pageBtn}
          onClick={() => setPage((p) => Math.min(Math.min(totalPages, 500), p + 1))}
          disabled={page >= Math.min(totalPages, 500)}
        >
          Suivant
        </button>
      </div>
    </div>
  );
}
