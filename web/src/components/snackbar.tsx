import { WarningCircleIcon } from "@phosphor-icons/react"

type SnackbarProps = {
  visible: boolean
  title: string
  description: string
}

export function Snackbar({ visible, title, description }: SnackbarProps) {
  return (
    <div className={`snackbar ${visible ? "snackbar--visible" : ""}`.trim()}>
      <WarningCircleIcon size={24} weight="fill" className="snackbar__icon" />
      <div className="snackbar__content">
        <strong className="snackbar__title">{title}</strong>
        <span className="snackbar__description">{description}</span>
      </div>
    </div>
  )
}
