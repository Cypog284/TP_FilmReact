import { Link } from "react-router-dom";
import { IMG_BASE } from "../api/tmdb";
import { useWishlist } from "../context/WishlistContext";
import styles from "./MovieCard.module.css";

export default function MovieCard({ movie }) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const inWish = isInWishlist(movie.id);

  return (
    <div className={styles.card}>
      <div className={styles.posterWrap}>
        {movie.vote_average !== undefined && (
          <div className={styles.rating}>⭐ {Number(movie.vote_average || 0).toFixed(1)}</div>
        )}

        <img
          className={styles.poster}
          src={movie.poster_path ? IMG_BASE + movie.poster_path : ""}
          alt={movie.title}
        />
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{movie.title}</h3>

        <div className={styles.actions}>
          <Link to={`/movie/${movie.id}`} style={{ textDecoration: "none" }}>
            <button className={`${styles.btn} ${styles.btnPrimary}`}>Détails</button>
          </Link>

          <button
            className={`${styles.btn} ${inWish ? styles.btnDanger : ""}`}
            onClick={() => (inWish ? removeFromWishlist(movie.id) : addToWishlist(movie))}
          >
            {inWish ? "Retirer" : "Ajouter"} wishlist
          </button>
        </div>
      </div>
    </div>
  );
}
