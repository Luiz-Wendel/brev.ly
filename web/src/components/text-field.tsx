import type { InputHTMLAttributes } from "react"

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function TextField({ label, error, className, id, ...props }: TextFieldProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="field">
      <label className={`field__label ${error ? "field__label--error" : ""}`.trim()} htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={`field__input ${error ? "field__input--error" : ""} ${className ?? ""}`.trim()}
        {...props}
      />
      {error ? <span className="field__error">{error}</span> : null}
    </div>
  )
}
