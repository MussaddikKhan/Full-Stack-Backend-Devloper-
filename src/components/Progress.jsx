import { useProgress } from "../hooks/useProgress";
export default function Progress({ items, compact = false }) {
  const { done } = useProgress();
  const count = items.filter((q) => done.includes(q.id)).length;
  return (
    <div className={"meta" + (compact ? " compact" : "")}>
      <span>
        {count} / {items.length} {compact ? "questions" : "studied"}
      </span>
      <div className="track">
        <div style={{ width: (count / items.length) * 100 + "%" }} />
      </div>
    </div>
  );
}
