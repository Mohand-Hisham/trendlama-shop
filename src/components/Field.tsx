import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

const Field = ({ id, label, hint, error, className = "", ...input }: Props) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 block font-medium">
      {label}
    </label>
    <input
      id={id}
      className="field"
      aria-invalid={!!error}
      aria-describedby={error || hint ? `${id}-note` : undefined}
      {...input}
    />
    {(error || hint) && (
      <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "font-medium text-sale" : "text-mute"}`}>
        {error || hint}
      </p>
    )}
  </div>
);

export default Field;
