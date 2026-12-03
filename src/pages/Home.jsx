
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
  return (
    <div>

      <Navbar />

      <section className="home-hero">

        <p className="section-label">
          YOUR CREATIVE WORKSPACE
        </p>

        <h1>
          A place for all
          <br />
          the things you create.
        </h1>

        <p>
          Organise your ideas, write your scripts,
          plan your content and keep your creative
          projects moving.
        </p>

        <Link to="/dashboard" className="nav-button">
          Open Amy workspace →
        </Link>

      </section>

      <section className="home-features">

        <h2>Everything in one place.</h2>

        <div className="home-feature-grid">
          <Link to="/ideas">Idea Vault </Link>
          <Link to="/scripts">Script Studio </Link>
          <Link to="/planner">Content Planner </Link>
          <Link to="/production">Production </Link>
          <Link to="/assets">Asset Library </Link>
          <Link to="/analytics">Analytics </Link>
        </div>

      </section>

    </div>
  );
}

export default Home;
