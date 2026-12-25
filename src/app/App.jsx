import { useEffect } from "react";
import { Routes, Route, useLocation, Link, Navigate } from "react-router-dom";
import Header from "../components/Header";
import { Home, Tracks } from "../features/library/Home";
import Library from "../features/library/Collection";
import { References } from "../features/library/Reading";
import Templates from "../features/templates/Templates";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Header />
      <main className="wrap">
        <Routes>
          <Route index element={<Home />} />
          <Route path="companies" element={<Tracks />} />
          <Route path="exams" element={<Tracks exam />} />
          {["companies", "exams", "topics"].map((kind) => (
            <Route
              key={kind}
              path={kind + "/:slug"}
              element={<Library kind={kind} />}
            />
          ))}
          {["scenarios", "saved", "search", "resume"].map((kind) => (
            <Route key={kind} path={kind} element={<Library kind={kind} />} />
          ))}
          <Route path="templates" element={<Templates />} />
          <Route path="references" element={<References />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="wrap row">
        <span>Prepare · Java interviews</span>
        <Link to="/references">References</Link>
        <Link to="/templates">Java templates</Link>
      </footer>
    </>
  );
}
