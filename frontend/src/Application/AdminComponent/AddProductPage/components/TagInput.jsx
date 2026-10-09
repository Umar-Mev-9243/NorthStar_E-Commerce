import React, { useState } from "react";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" />
    </svg>
  );
}

export default function TagInput({ tags, onChange }) {
  const [value, setValue] = useState("");

  const addTag = () => {
    const tag = value.trim();
    if (!tag || tags.includes(tag)) return;
    onChange([...tags, tag]);
    setValue("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
    }

    if (event.key === "Backspace" && !value && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-[#D32F45] focus-within:ring-4 focus-within:ring-[#D32F45]/10">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
            {tag}
            <button type="button" onClick={() => onChange(tags.filter((item) => item !== tag))} className="cursor-pointer rounded text-slate-400 hover:text-slate-700">
              <XIcon />
            </button>
          </span>
        ))}
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={tags.length ? "Add tag" : "e.g. new, featured, summer"}
          className="min-w-[140px] flex-1 border-0 bg-transparent py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
    </div>
  );
}
