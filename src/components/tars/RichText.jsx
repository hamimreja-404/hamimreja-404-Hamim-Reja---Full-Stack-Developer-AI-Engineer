import React from "react";

// Small, safe markdown subset for TARS replies: paragraphs, bullet/numbered lists,
// **bold**, `code` and [links](https://...). No raw HTML is ever injected.
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/|mailto:|\/)[^)\s]+\)|https?:\/\/[^\s)]+)/g;

function renderInline(text, keyPrefix) {
  return text.split(INLINE).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={key} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] dark:bg-slate-800">
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    const href = link ? link[2] : /^https?:\/\//.test(part) ? part : null;
    if (href) {
      const external = !href.startsWith("/");
      return (
        <a
          key={key}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className="font-medium text-cyan-700 underline decoration-cyan-500/40 underline-offset-2 transition-colors hover:text-cyan-600 hover:decoration-cyan-500 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          {link ? link[1] : part.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export default function RichText({ text }) {
  const blocks = [];
  let list = null;

  text.split("\n").forEach((rawLine, i) => {
    const line = rawLine.trimEnd();
    const bullet = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      const ordered = /^\s*\d/.test(line);
      if (!list || list.ordered !== ordered) {
        list = { ordered, items: [] };
        blocks.push(list);
      }
      list.items.push(bullet[1]);
      return;
    }
    list = null;
    if (line.trim()) blocks.push({ paragraph: line.replace(/^#+\s*/, ""), key: i });
  });

  return (
    <div className="space-y-2">
      {blocks.map((block, b) => {
        if (block.items) {
          const Tag = block.ordered ? "ol" : "ul";
          return (
            <Tag
              key={b}
              className={`space-y-1 pl-4 ${block.ordered ? "list-decimal" : "list-none"} marker:text-cyan-500`}
            >
              {block.items.map((item, j) => (
                <li key={j} className={block.ordered ? "" : "relative before:absolute before:-left-3.5 before:top-[0.6em] before:h-1 before:w-2 before:bg-cyan-500/80"}>
                  {renderInline(item, `${b}-${j}`)}
                </li>
              ))}
            </Tag>
          );
        }
        return <p key={b}>{renderInline(block.paragraph, `p${b}`)}</p>;
      })}
    </div>
  );
}
