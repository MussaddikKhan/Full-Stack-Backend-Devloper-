import { useEffect } from "react";
import { Routes, Route, useLocation, Link, Navigate } from "react-router-dom";
import Header from "../components/Header";
import { Home, Tracks } from "../features/library/Home";
import Library from "../features/library/Collection";
import Reader from "../features/learn/Reader";
import Templates from "../features/templates/Templates";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Header />
      <main className={pathname.startsWith("/learn") ? "book-shell" : "wrap"}>
        <Routes>
          <Route index element={<Navigate to="/learn" replace />} />
          <Route path="learn/:subject?/:chapter?" element={<Reader />} />
          <Route path="practice" element={<Home />} />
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

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!pathname.startsWith("/learn") && (
        <footer className="wrap row">
          <span>Prepare · Java interviews</span>
          <Link to="/learn">Learn</Link>
          <Link to="/templates">Java templates</Link>
        </footer>
      )}
    </>
  );
}
