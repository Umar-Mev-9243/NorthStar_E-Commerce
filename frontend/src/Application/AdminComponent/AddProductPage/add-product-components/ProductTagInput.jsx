import { useState } from "react";
import { Plus, X } from "lucide-react";

export default function TagInput({ tags = [], onChange, id = "product-tags-input" }) {
  const [value, setValue] = useState("");

  const addTag = () => {
    const tag = value.trim().replace(/,$/, "");
    if (!tag) return;

    const exists = tags.some((item) => item.toLowerCase() === tag.toLowerCase());
    if (!exists) onChange([...tags, tag]);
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
    <div className="ns-product-tag-control">
      <div className="ns-product-tag-list">
        {tags.map((tag) => (
          <span className="ns-product-tag" key={tag}>
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag} tag`}
              onClick={() => onChange(tags.filter((item) => item !== tag))}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={tags.length ? "Add another tag" : "e.g. new, featured, summer"}
          aria-label="Add product tag"
        />
        {value.trim() && (
          <button className="ns-product-tag-add" type="button" onClick={addTag} aria-label="Add tag">
            <Plus size={13} /> Add
          </button>
        )}
      </div>
    </div>
  );
}
