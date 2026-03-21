import type { ReactNode } from "react"

type SnackbarProps = {
  visible: boolean
  children: ReactNode
}

export function Snackbar({ visible, children }: SnackbarProps) {
  return <div className={`snackbar ${visible ? "snackbar--visible" : ""}`.trim()}>{children}</div>
}
