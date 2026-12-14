
function FormLabel({ children, htmlFor, required = false, hint }) {
  return (
    <div className="ns-product-field-heading">
      <label className="ns-product-field-label" htmlFor={htmlFor}>
        {children}
        {required && <span className="ns-product-required">*</span>}
      </label>
      {hint && <span className="ns-product-field-hint-inline">{hint}</span>}
    </div>
  );
}

const getControlClasses = (error, extra = "") =>
  `ns-product-control${error ? " has-error" : ""}${extra ? ` ${extra}` : ""}`;

function FieldError({ id, error }) {
  if (!error) return null;
  return <p className="ns-product-field-error" id={`${id}-error`} role="alert">{error}</p>;
}

export function TextInput({ id, label, required, hint, error, className = "", ...props }) {
  return (
    <div className={`ns-product-field ${className}`.trim()}>
      <FormLabel htmlFor={id} required={required} hint={hint}>{label}</FormLabel>
      <input
        id={id}
        className={getControlClasses(error)}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={id} error={error} />
    </div>
  );
}

export function NumberInput({ id, label, required, hint, error, prefix, step = "0.01", className = "", ...props }) {
  return (
    <div className={`ns-product-field ${className}`.trim()}>
      <FormLabel htmlFor={id} required={required} hint={hint}>{label}</FormLabel>
      <div className={`ns-product-number-wrap${prefix ? " has-prefix" : ""}`}>
        {prefix && <span className="ns-product-number-prefix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          type="number"
          min="0"
          step={step}
          className={getControlClasses(error)}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}

export function TextArea({ id, label, required, hint, error, className = "", ...props }) {
  return (
    <div className={`ns-product-field ${className}`.trim()}>
      <FormLabel htmlFor={id} required={required} hint={hint}>{label}</FormLabel>
      <textarea
        id={id}
        rows={5}
        className={getControlClasses(error, "ns-product-textarea")}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={id} error={error} />
    </div>
  );
}

export function SelectInput({ id, label, required, hint, error, children, className = "", ...props }) {
  return (
    <div className={`ns-product-field ${className}`.trim()}>
      <FormLabel htmlFor={id} required={required} hint={hint}>{label}</FormLabel>
      <div className="ns-product-select-wrap">
        <select
          id={id}
          className={getControlClasses(error, "ns-product-select")}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        >
          {children}
        </select>
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}
