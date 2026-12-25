import { createContext, useContext, useState, useEffect } from "react";
import { readProgress, storageKey } from "./storage.js";

const ProgressContext = createContext(null);
export const useProgress = () => useContext(ProgressContext);
export function ProgressProvider({ children }) {
  const [progress, update] = useState(() => {
    try {
      return readProgress(localStorage);
    } catch {
      return { saved: [], done: [], notes: {} };
    }
  });
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [progress]);
  function toggle(field, id) {
    update((prev) => ({
      ...prev,
      [field]: prev[field].includes(id)
        ? prev[field].filter((x) => x !== id)
        : [...prev[field], id],
    }));
  }
  function note(id, text) {
    update((prev) => ({ ...prev, notes: { ...prev.notes, [id]: text } }));
  }
  return (
    <ProgressContext.Provider value={{ ...progress, toggle, note }}>
      {failed && (
        <p className="wrap" role="alert">
          Browser storage is unavailable. Changes will last only for this visit.
        </p>
      )}
      {children}
    </ProgressContext.Provider>
  );
}
