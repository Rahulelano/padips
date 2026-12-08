import { useState } from 'react';

type Rules<T> = Partial<Record<keyof T, (value: string, all: T) => string | undefined>>;

/** Minimal form state + validation helper. */
export function useForm<T extends Record<string, string>>(initial: T, rules: Rules<T>) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState(false);

  const validate = (v: T) => {
    const next: Partial<Record<keyof T, string>> = {};
    (Object.keys(rules) as (keyof T)[]).forEach((k) => {
      const msg = rules[k]?.(v[k] ?? '', v);
      if (msg) next[k] = msg;
    });
    return next;
  };

  const set = (k: keyof T) => (e: { target: { value: string } }) => {
    const v = { ...values, [k]: e.target.value };
    setValues(v);
    if (touched) setErrors(validate(v));
  };

  const submit = (onValid: (v: T) => void) => (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onValid(values);
  };

  const reset = () => {
    setValues(initial);
    setErrors({});
    setTouched(false);
  };

  return { values, errors, set, submit, reset };
}

export const required = (label: string) => (v: string) => (v.trim() ? undefined : `${label} is required`);
