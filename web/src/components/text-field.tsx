import { WarningIcon } from "@phosphor-icons/react"
import type { InputHTMLAttributes } from "react"

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  prefix?: string
}

export function TextField({ label, error, className, id, prefix, ...props }: TextFieldProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="field">
      <label className={`field__label ${error ? "field__label--error" : ""}`.trim()} htmlFor={inputId}>
        {label}
      </label>
      {prefix ? (
        <div className={`field__control ${error ? "field__control--error" : ""}`.trim()}>
          <span className="field__prefix">{prefix}</span>
          <input id={inputId} className={`field__input field__input--inline ${className ?? ""}`.trim()} {...props} />
        </div>
      ) : (
        <input
          id={inputId}
          className={`field__input ${error ? "field__input--error" : ""} ${className ?? ""}`.trim()}
          {...props}
        />
      )}
      {error ? (
        <span className="field__error">
          <WarningIcon size={16} />
          <span>{error}</span>
        </span>
      ) : null}
    </div>
  )
}
