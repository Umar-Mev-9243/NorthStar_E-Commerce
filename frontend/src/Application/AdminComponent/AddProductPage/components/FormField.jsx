import React from "react";

const inputBase =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#D32F45] focus:ring-4 focus:ring-[#D32F45]/10 disabled:cursor-not-allowed disabled:bg-slate-50";

export function FormLabel({ children, htmlFor, required = false, hint }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-800">
        {children}
        {required && <span className="ml-1 text-[#D32F45]">*</span>}
      </label>
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </div>
  );
}

export function TextInput({ id, label, required, hint, error, ...props }) {
  return (
    <div>
      <FormLabel htmlFor={id} required={required} hint={hint}>
        {label}
      </FormLabel>
      <input id={id} className={`${inputBase} ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""}`} {...props} />
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function NumberInput({ id, label, required, hint, error, prefix, ...props }) {
  return (
    <div>
      <FormLabel htmlFor={id} required={required} hint={hint}>
        {label}
      </FormLabel>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min="0"
          step="0.01"
          className={`${inputBase} ${prefix ? "pl-10" : ""} ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function TextArea({ id, label, required, hint, error, ...props }) {
  return (
    <div>
      <FormLabel htmlFor={id} required={required} hint={hint}>
        {label}
      </FormLabel>
      <textarea
        id={id}
        rows={6}
        className={`${inputBase} resize-y ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function SelectInput({ id, label, required, hint, error, children, ...props }) {
  return (
    <div>
      <FormLabel htmlFor={id} required={required} hint={hint}>
        {label}
      </FormLabel>
      <select id={id} className={`${inputBase} appearance-none pr-10 ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""}`} {...props}>
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
