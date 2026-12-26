import Prism from "prismjs";
import "prismjs/components/prism-java";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-bash";

export default function HighlightedCode({ text, lang }) {
  const grammar = Prism.languages[lang === "java-files" ? "java" : lang];
  return (
    <pre>
      {grammar ? (
        <code
          dangerouslySetInnerHTML={{
            __html: Prism.highlight(text, grammar, lang),
          }}
        />
      ) : (
        <code>{text}</code>
      )}
    </pre>
  );
}
