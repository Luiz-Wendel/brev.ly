import type { PropsWithChildren } from "react"

type SurfaceCardProps = PropsWithChildren<{
  className?: string
}>

export function SurfaceCard({ className, children }: SurfaceCardProps) {
  return <section className={`surface-card ${className ?? ""}`.trim()}>{children}</section>
}
