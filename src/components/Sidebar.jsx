
import { NavLink, Link } from "react-router-dom";

function Sidebar() {

  const menuItems = [
    { name: "Overview", path: "/dashboard" },
    { name: "Idea Vault", path: "/ideas" },
    { name: "Script Studio", path: "/scripts" },
    { name: "Content Planner", path: "/planner" },
    { name: "Production", path: "/production" },
    { name: "Asset Library", path: "/assets" },
    { name: "Analytics", path: "/analytics" }
  ];

  return (
    <aside className="sidebar">

      <Link to="/" className="logo">
        amy.
      </Link>

      <p className="sidebar-label">WORKSPACE</p>

      {menuItems.map((item) => (
        <NavLink
          to={item.path}
          key={item.path}
          className={({ isActive }) =>
            isActive ? "side-link active" : "side-link"
          }
        >
          {item.name}
        </NavLink>
      ))}

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="side-link">
          Settings
        </NavLink>

        <Link to="/" className="side-link">
          Back to website
        </Link>
      </div>

    </aside>
  );
}

export default Sidebar;
