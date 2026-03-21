import type { ButtonHTMLAttributes, ReactNode } from "react"

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
}

export function IconButton({ className, ...props }: IconButtonProps) {
  return <button className={`icon-button ${className ?? ""}`.trim()} {...props} />
}
