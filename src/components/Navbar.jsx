import { NavLink } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { wishlist } = useWishlist();

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <div className={styles.brand}>🎬 MovieApp</div>

        <div className={styles.links}>
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? styles.active : styles.link)}
          >
            Films
          </NavLink>

          <NavLink
            to="/wishlist"
            className={({ isActive }) => (isActive ? styles.active : styles.link)}
          >
            Wishlist <span className={styles.badge}>{wishlist.length}</span>
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
