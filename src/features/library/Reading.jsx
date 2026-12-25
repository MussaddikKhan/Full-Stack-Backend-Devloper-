import { Link } from "react-router-dom";
import { reading, sources } from "../../data/references";
import { topics, projects } from "../../data/catalog";

function Links({ links }) {
  return (
    <div className="external">
      {links.map(([name, href]) => (
        <a key={name} target="_blank" rel="noreferrer" href={href}>
          {name} ↗
        </a>
      ))}
    </div>
  );
}
export function FurtherReading({ topic }) {
  const { book, links } = reading[topic];
  return (
    <div className="reading">
      <p>{book}</p>
      <Links links={links} />
    </div>
  );
}
export function References() {
  return (
    <div className="page reading-page">
      <h2>Reading list</h2>
      <p>
        The questions here are written for practice. Use these sources to
        explore a topic in more depth.
      </p>
      {sources.map(([name, href, desc]) => (
        <div className="source" key={name}>
          <a href={href} target="_blank" rel="noreferrer">
            {name} ↗
          </a>
          <p>{desc}</p>
        </div>
      ))}
      {[...topics, projects].map((t) => (
        <section key={t.id}>
          <h3>
            <Link to={t === projects ? "/resume" : "/topics/" + t.id}>
              {t.name} →
            </Link>
          </h3>
          <FurtherReading topic={t.id} />
        </section>
      ))}
    </div>
  );
}
