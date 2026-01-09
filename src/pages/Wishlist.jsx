import { useMemo, useState } from "react";
import { useWishlist } from "../context/WishlistContext";
import { IMG_BASE } from "../api/tmdb";
import { Link } from "react-router-dom";

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return wishlist;
    return wishlist.filter((m) => (m.title || "").toLowerCase().includes(q));
  }, [wishlist, query]);

  return (
    <div style={{ padding: 16 }}>
      <h1>Wishlist</h1>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher dans la wishlist…"
        style={{
          padding: "10px 12px",
          borderRadius: 10,
          border: "1px solid #ddd",
          minWidth: 280,
          margin: "10px 0 16px",
        }}
      />

      {filtered.length === 0 ? (
        <p>Aucun film dans la wishlist.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 12,
          }}
        >
          {filtered.map((m) => (
            <div
              key={m.id}
              style={{ border: "1px solid #ddd", borderRadius: 12, overflow: "hidden" }}
            >
              <img
                src={m.poster_path ? IMG_BASE + m.poster_path : ""}
                alt={m.title}
                style={{ width: "100%", background: "#f2f2f2" }}
              />

              <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                <div>
                  <h4 style={{ margin: "4px 0" }}>{m.title}</h4>
                  <p style={{ margin: 0, color: "#444", fontSize: 14 }}>
                    ⭐ {Number(m.vote_average || 0).toFixed(1)}
                  </p>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Link to={`/movie/${m.id}`} style={{ textDecoration: "none" }}>
                    <button style={{ padding: "6px 10px", borderRadius: 8, cursor: "pointer" }}>
                      Détails
                    </button>
                  </Link>

                  <button
                    onClick={() => removeFromWishlist(m.id)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 8,
                      cursor: "pointer",
                      border: "1px solid #b00020",
                      background: "#fff",
                      color: "#b00020",
                    }}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
