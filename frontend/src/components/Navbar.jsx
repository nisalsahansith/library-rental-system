
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/books");
  };

  return (
    <nav className="navbar">
      <Link to="/books" className="navbar-brand">
        <span>BookNest</span>
      </Link>

      <div className="navbar-links">
        <Link to="/books">Books</Link>
        <Link to="/cart">My Cart</Link>

        {isAuthenticated ? (
          <>
            <Link to="/orders">My Rentals</Link>

            <span className="navbar-user">
              Hello, {user?.name || "Reader"}
            </span>

            <button onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
