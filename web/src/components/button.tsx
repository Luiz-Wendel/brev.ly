import type { ButtonHTMLAttributes, ReactNode } from "react"

type ButtonVariant = "primary" | "secondary"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  children: ReactNode
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return <button className={`button button--${variant} ${className ?? ""}`.trim()} {...props} />
}
