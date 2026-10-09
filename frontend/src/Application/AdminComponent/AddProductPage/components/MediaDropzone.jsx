import React, { useEffect, useRef, useState } from "react";

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 16V4" strokeLinecap="round" />
      <path d="m7 9 5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 20h14" strokeLinecap="round" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="m21 15-4.2-4.2a1 1 0 0 0-1.4 0L8 18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function MediaDropzone({ value, onChange }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!value) {
      setPreview("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(value);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  const handleFiles = (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) {
      window.alert("Please choose an image smaller than 5MB.");
      return;
    }
    onChange(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />

      {preview ? (
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          <img src={preview} alt="Product preview" className="h-72 w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent px-4 pb-4 pt-10 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onChange(null)}
              className="cursor-pointer rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer rounded-lg bg-[#D32F45] px-3 py-2 text-xs font-semibold text-white shadow-sm"
            >
              Replace
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFiles(event.dataTransfer.files);
          }}
          className="cursor-pointer group flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center transition hover:border-[#D32F45]/60 hover:bg-[#D32F45]/[0.02]"
        >
          <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-white text-[#D32F45] shadow-sm ring-1 ring-slate-200 transition group-hover:ring-[#D32F45]/20">
            <UploadIcon />
          </span>
          <span className="text-sm font-semibold text-slate-800">Drop your product image here</span>
          <span className="mt-1.5 text-xs text-slate-500">or click to browse from your computer</span>
          <span className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
            <ImageIcon /> PNG, JPG or WEBP · Max 5MB
          </span>
        </button>
      )}
    </div>
  );
}
