import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { IMG_BASE, tmdb } from "../api/tmdb";
import { useWishlist } from "../context/WishlistContext";
import MovieCard from "../components/MovieCard";
import styles from "./MovieDetail.module.css";
import { pushRecentlyViewed } from "../utils/recentlyViewed";

export default function MovieDetail() {
  const { id } = useParams();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const inWish = isInWishlist(id);

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [trailerKey, setTrailerKey] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const topCast = useMemo(() => (cast || []).slice(0, 10), [cast]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [detail, credits, sim, videos] = await Promise.all([
          tmdb.movieDetail(id),
          tmdb.movieCredits(id),
          tmdb.movieSimilar(id),
          tmdb.movieVideos(id),
        ]);

        if (cancelled) return;

        setMovie(detail);
        pushRecentlyViewed(detail);
        setCast(credits.cast || []);
        setSimilar(sim.results || []);

        const yt = (videos.results || []).filter((v) => v.site === "YouTube");
        const trailer =
          yt.find((v) => v.type === "Trailer" && /official/i.test(v.name)) ||
          yt.find((v) => v.type === "Trailer") ||
          yt[0];

        setTrailerKey(trailer?.key || "");
      } catch (err) {
        console.error(err);
        setError("Erreur lors du chargement du film");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p className={styles.container}>Chargement...</p>;
  if (error) return <p className={styles.container}>{error}</p>;
  if (!movie) return null;

  return (
    <div className={styles.container}>
      <Link to="/" className={styles.back}>
        ← Retour
      </Link>

      {/* Header */}
      <div className={styles.header}>
        <img
          src={movie.poster_path ? IMG_BASE + movie.poster_path : ""}
          alt={movie.title}
          className={styles.poster}
        />

        <div className={styles.details}>
          <h1>{movie.title}</h1>

          <p className={styles.meta}>
            ⭐ {Number(movie.vote_average || 0).toFixed(1)} •{" "}
            {movie.release_date || "—"}{" "}
            {movie.runtime ? `• ${movie.runtime} min` : ""}
          </p>

          <p className={styles.overview}>
            {movie.overview || "Aucun résumé."}
          </p>

          <button
            onClick={() =>
              inWish
                ? removeFromWishlist(movie.id)
                : addToWishlist(movie)
            }
            className={`${styles.wishlistBtn} ${
              inWish ? styles.wishlistRemove : styles.wishlistAdd
            }`}
          >
            {inWish ? "Retirer de la wishlist" : "Ajouter à la wishlist"}
          </button>
        </div>
      </div>

      {/* Trailer */}
      {trailerKey && (
        <section className={styles.section}>
          <h2>Bande-annonce</h2>
          <div className={styles.videoWrapper}>
            <iframe
              title="Trailer"
              src={`https://www.youtube.com/embed/${trailerKey}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {/* Cast */}
      <section className={styles.section}>
        <h2>Acteurs principaux</h2>
        <div className={styles.castGrid}>
          {topCast.map((a) => (
            <div key={a.credit_id} className={styles.actorCard}>
              <img
                src={a.profile_path ? IMG_BASE + a.profile_path : ""}
                alt={a.name}
                className={styles.actorImg}
              />
              <div>
                <div style={{ fontWeight: 700 }}>{a.name}</div>
                <div style={{ color: "#555", fontSize: 13 }}>
                  {a.character}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Similar */}
      <section className={styles.section}>
        <h2>Films similaires</h2>
        <div className={styles.similarGrid}>
          {similar.slice(0, 12).map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
