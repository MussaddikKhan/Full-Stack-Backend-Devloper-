import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { Search, Bookmark } from "lucide-react";
import { useEffect } from "react";
const pages = [
  ["/learn", "Learn"],
  ["/practice", "Practice"],
  ["/scenarios", "Scenarios"],
  ["/companies", "Companies"],
  ["/exams", "Exams"],
  ["/saved", "Saved"],
];
export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    function search(e) {
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.target.closest("input,textarea,select,dialog")
      ) {
        e.preventDefault();
        navigate("/search");
      }
    }
    document.addEventListener("keydown", search);
    return () => document.removeEventListener("keydown", search);
  }, [navigate]);
  return (
    <header>
      <div className="wrap bar">
        <Link to="/" className="brand">
          <img src="./mark.svg" width="31" height="31" alt="" />
          Prepare
        </Link>
        <nav>
          {pages.map(([to, label]) => (
            <NavLink
              to={to}
              key={to}
              className={({ isActive }) =>
                isActive ||
                (to === "/practice" && pathname.startsWith("/topics/"))
                  ? "active"
                  : undefined
              }
            >
              {label === "Saved" && <Bookmark />}
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="tools">
          <Link
            to="/search"
            className="button"
            id="find"
            aria-label="Search lessons and questions"
          >
            <Search />
            <small>Search</small>
            <kbd>/</kbd>
          </Link>
          <Link
            to="/resume"
            className="button"
            id="profile"
            aria-label="My interview story"
          >
            MK
          </Link>
        </div>
      </div>
    </header>
  );
}
