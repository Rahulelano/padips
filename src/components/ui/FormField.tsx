import type { ReactNode } from 'react';

type Common = { label: string; name: string; error?: string; required?: boolean; className?: string };

export function Field({ label, name, error, required, className = '', children }: Common & { children: ReactNode }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={name} className="label">
        {label} {required && <span className="text-terracotta">*</span>}
      </label>
      {children}
      {error && <p id={`${name}-error`} className="error-text" role="alert">{error}</p>}
    </div>
  );
}

export function TextInput({
  label,
  name,
  error,
  required,
  className,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
}: Common & {
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <Field label={label} name={name} error={error} required={required} className={className}>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`input ${error ? 'input-error' : ''}`}
      />
    </Field>
  );
}

export function TextArea({
  label,
  name,
  error,
  required,
  className,
  value,
  onChange,
  placeholder,
  rows = 5,
}: Common & { value: string; onChange: (e: { target: { value: string } }) => void; placeholder?: string; rows?: number }) {
  return (
    <Field label={label} name={name} error={error} required={required} className={className}>
      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`input resize-none ${error ? 'input-error' : ''}`}
      />
    </Field>
  );
}

export function SelectInput({
  label,
  name,
  error,
  required,
  className,
  value,
  onChange,
  options,
}: Common & { value: string; onChange: (e: { target: { value: string } }) => void; options: string[] }) {
  return (
    <Field label={label} name={name} error={error} required={required} className={className}>
      <select id={name} name={name} value={value} onChange={onChange} aria-invalid={!!error} className={`input cursor-pointer ${error ? 'input-error' : ''}`}>
        <option value="">Select an option</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </Field>
  );
}
