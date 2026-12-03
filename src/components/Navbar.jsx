
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">

      <Link to="/" className="logo">
        amy.
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/features">Features</Link>
        <Link to="/pricing">Pricing</Link>
      </div>

      <Link to="/dashboard" className="nav-button">
        Open workspace
      </Link>

    </nav>
  );
}

export default Navbar;
