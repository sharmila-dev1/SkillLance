import { useState } from "react";

const LONG_TEXT_LENGTH = 220;

export default function ExpandableText({ text }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > LONG_TEXT_LENGTH;

  return (
    <>
      <p
        className={`fh-prewrap mb-1 ${
          isLong && !expanded ? "fh-line-clamp-3" : ""
        }`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          className="btn btn-link btn-sm p-0"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </>
  );
}
