import { InfoIcon, WarningCircleIcon } from "@phosphor-icons/react"

export type SnackbarVariant = "error" | "info"

type SnackbarProps = {
  visible: boolean
  title: string
  description: string
  variant?: SnackbarVariant
}

export function Snackbar({ visible, title, description, variant = "error" }: SnackbarProps) {
  const Icon = variant === "info" ? InfoIcon : WarningCircleIcon

  return (
    <div className={`snackbar snackbar--${variant} ${visible ? "snackbar--visible" : ""}`.trim()}>
      <Icon size={24} weight="fill" className="snackbar__icon" />
      <div className="snackbar__content">
        <strong className="snackbar__title">{title}</strong>
        <span className="snackbar__description">{description}</span>
      </div>
    </div>
  )
}
