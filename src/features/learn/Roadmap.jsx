import { useState, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight, Search } from "lucide-react";

function Branch({ title, current, children, filtering, count }) {
  const [expanded, setExpanded] = useState(Boolean(current));
  useLayoutEffect(() => {
    if (current) setExpanded(true);
  }, [current]);
  const visible = filtering || expanded;
  return (
    <div className="branch">
      <button
        type="button"
        data-active={!!current}
        aria-expanded={visible}
        disabled={filtering}
        onClick={() => setExpanded(!expanded)}
      >
        <ChevronRight />
        {title}
        <small>{count}</small>
      </button>
      {visible && <div className="children">{children}</div>}
    </div>
  );
}

export default function Roadmap({ course, lesson, read, close }) {
  const [filter, search] = useState("");
  const tree = useRef(null);
  const term = filter.trim().toLowerCase();
  const shown = term
    ? course.chapters.filter((c) => {
        const title = [c.group, c.branch, c.name, c.title]
          .join(" ")
          .toLowerCase();
        return (
          title.includes(term) ||
          (term.length >= 4 && c.body.toLowerCase().includes(term))
        );
      })
    : course.chapters;
  useLayoutEffect(() => {
    const el = tree.current;
    const frame = requestAnimationFrame(() => {
      const link = el.querySelector("[aria-current]");
      if (!link) return;
      const top = link.offsetTop;
      if (
        top < el.scrollTop ||
        top + link.offsetHeight > el.scrollTop + el.clientHeight
      ) {
        const group = link.closest(".roadmap > .branch");
        const groupTop = group?.offsetTop ?? top;
        el.scrollTop = Math.max(
          0,
          top + link.offsetHeight - groupTop < el.clientHeight
            ? groupTop
            : top - el.clientHeight * 0.45,
        );
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [lesson, term]);
  const item = (c) => (
    <Link
      key={c.id}
      to={c.path}
      onClick={() => {
        search("");
        close?.();
      }}
      aria-current={lesson === c ? "page" : undefined}
    >
      <span className={read.includes(c.id) ? "checked" : ""}>
        {read.includes(c.id) ? (
          <Check aria-label="Completed" />
        ) : (
          String(c.index + 1).padStart(2, "0")
        )}
      </span>
      {c.name}
    </Link>
  );
  if (!course.chapters[0]?.group)
    return (
      <div className="chapter-list" ref={tree}>
        {course.chapters.map(item)}
      </div>
    );
  return (
    <>
      <label className="road-search">
        <Search />
        <input
          type="search"
          placeholder="Find a topic"
          aria-label={"Find a topic in " + course.name}
          value={filter}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div ref={tree} className="chapter-list roadmap">
        {!shown.length && <p>No matching topic</p>}
        {Object.entries(Object.groupBy(shown, (c) => c.group)).map(
          ([group, entries]) => (
            <Branch
              key={group}
              title={group}
              current={entries.includes(lesson) ? lesson.id : null}
              count={entries.length}
              filtering={!!term}
            >
              {Object.entries(
                Object.groupBy(entries, (c) => c.branch || ""),
              ).map(([sub, list]) =>
                sub ? (
                  <Branch
                    key={sub}
                    title={sub}
                    current={list.includes(lesson) ? lesson.id : null}
                    count={list.length}
                    filtering={!!term}
                  >
                    {list.map(item)}
                  </Branch>
                ) : (
                  list.map(item)
                ),
              )}
            </Branch>
          ),
        )}
      </div>
    </>
  );
}
