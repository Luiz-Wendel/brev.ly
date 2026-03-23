import { zodResolver } from "@hookform/resolvers/zod"
import {
  CircleNotchIcon,
  CopyIcon,
  DownloadSimpleIcon,
  LinkIcon,
  LinkSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import SimpleBar from "simplebar-react"
import type SimpleBarCore from "simplebar-core"
import { z } from "zod"

import { Button } from "../components/button"
import { IconButton } from "../components/icon-button"
import { Logo } from "../components/logo"
import type { SnackbarVariant } from "../components/snackbar"
import { Snackbar } from "../components/snackbar"
import { SurfaceCard } from "../components/surface-card"
import { TextField } from "../components/text-field"
import { createLink, deleteLink, exportLinksCsv, getExportJob, listLinks } from "../lib/api"
import { buildShortUrl, buildShortUrlLabel } from "../lib/config"
import { ApiError } from "../lib/http"

const shortCodePattern = /^[a-z0-9-]{3,24}$/

function extractShortCode(rawValue: string) {
  const trimmed = rawValue.trim()

  return trimmed
    .replace(/^https?:\/\/[^/]+\//i, "")
    .replace(/^brev\.ly\//i, "")
    .replace(/^\/+/, "")
}

const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .trim()
    .min(1, "Informe uma URL válida.")
    .url("Informe uma URL válida."),
  shortCode: z
    .string()
    .trim()
    .min(1, "Informe uma URL minúscula e sem espaço/caractere especial.")
    .transform((value) => extractShortCode(value))
    .refine((value) => shortCodePattern.test(value), "Informe uma URL minúscula e sem espaço/caractere especial."),
})

type CreateLinkFormData = z.infer<typeof createLinkSchema>
type SnackbarState = {
  title: string
  description: string
  variant: SnackbarVariant
}

export function HomePage() {
  const queryClient = useQueryClient()
  const [copiedShortCode, setCopiedShortCode] = useState<string | null>(null)
  const [snackbarState, setSnackbarState] = useState<SnackbarState | null>(null)
  const snackbarTimeoutRef = useRef<number | undefined>(undefined)
  const linksScrollRef = useRef<SimpleBarCore | null>(null)

  const form = useForm<CreateLinkFormData>({
    resolver: zodResolver(createLinkSchema),
    defaultValues: {
      originalUrl: "",
      shortCode: "",
    },
  })

  const linksQuery = useQuery({
    queryKey: ["links"],
    queryFn: listLinks,
  })

  const createMutation = useMutation({
    mutationFn: createLink,
    onSuccess: async () => {
      form.reset()
      await queryClient.invalidateQueries({ queryKey: ["links"] })
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        showSnackbar("Essa URL encurtada já existe.", "Erro no cadastro")
        return
      }

      if (error instanceof ApiError) {
        showSnackbar(error.message, "Erro no cadastro")
      }
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteLink,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["links"] })
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        showSnackbar(error.message, "Erro ao remover")
        return
      }

      showSnackbar("Não foi possível remover o link.", "Erro ao remover")
    },
  })

  function onDelete(shortCode: string) {
    if (deleteMutation.isPending) {
      return
    }

    const shouldDelete = window.confirm(`Você realmente quer apagar o link ${shortCode}?`)

    if (!shouldDelete) {
      return
    }

    deleteMutation.mutate(shortCode)
  }

  function showSnackbar(description: string, title = "Erro", variant: SnackbarVariant = "error") {
    setSnackbarState({
      title,
      description,
      variant,
    })
  }

  const exportMutation = useMutation({
    mutationFn: async () => {
      const createdJob = await exportLinksCsv()
      const jobId = createdJob.job.id

      for (let attempt = 0; attempt < 120; attempt++) {
        await new Promise<void>((resolve) => {
          window.setTimeout(() => resolve(), 1000)
        })

        const jobResponse = await getExportJob(jobId)
        const exportJob = jobResponse.job

        if (exportJob.status === "completed" && exportJob.url && exportJob.fileName) {
          return {
            url: exportJob.url,
            fileName: exportJob.fileName,
          }
        }

        if (exportJob.status === "failed") {
          throw new ApiError(exportJob.error ?? "Could not export CSV", 502, exportJob)
        }
      }

      throw new ApiError("Export timeout. Try again in a moment.", 408, null)
    },
    onSuccess: (response) => {
      const anchor = document.createElement("a")
      anchor.href = response.url
      anchor.download = response.fileName
      anchor.rel = "noreferrer"
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        showSnackbar(error.message, "Erro ao exportar")
        return
      }

      showSnackbar("Não foi possível exportar o CSV agora.", "Erro ao exportar")
    },
  })

  const links = linksQuery.data?.links ?? []

  useEffect(() => {
    if (!snackbarState) {
      return
    }

    if (snackbarTimeoutRef.current) {
      window.clearTimeout(snackbarTimeoutRef.current)
    }

    snackbarTimeoutRef.current = window.setTimeout(() => {
      setSnackbarState(null)
    }, 4_000)

    return () => {
      if (snackbarTimeoutRef.current) {
        window.clearTimeout(snackbarTimeoutRef.current)
      }
    }
  }, [snackbarState])

  useEffect(() => {
    const recalculateScroll = () => {
      linksScrollRef.current?.recalculate()
    }

    const onResize = () => {
      window.requestAnimationFrame(recalculateScroll)
    }

    window.addEventListener("resize", onResize)
    recalculateScroll()

    return () => {
      window.removeEventListener("resize", onResize)
    }
  }, [links.length])

  async function onCopy(shortCode: string) {
    try {
      await navigator.clipboard.writeText(buildShortUrl(shortCode))
      setCopiedShortCode(shortCode)
      showSnackbar(`O link ${shortCode} foi copiado para a área de transferência.`, "Link copiado com sucesso", "info")
      window.setTimeout(() => {
        setCopiedShortCode((current) => (current === shortCode ? null : current))
      }, 1200)
    } catch {
      showSnackbar("Não foi possível copiar o link. Tente novamente.", "Erro ao copiar")
    }
  }

  return (
    <main className="page-wrapper page-wrapper--home">
      <div className="home-shell">
        <Logo />

        <div className="home-content">
          <SurfaceCard className="new-link-card">
            <h1 className="section-title">Novo link</h1>

            <form
              className="link-form"
              onSubmit={form.handleSubmit((values) => {
                if (createMutation.isPending) {
                  return
                }

                createMutation.mutate(values)
              })}
            >
              <TextField
                label="LINK ORIGINAL"
                placeholder="www.exemplo.com.br"
                autoComplete="off"
                error={form.formState.errors.originalUrl?.message}
                {...form.register("originalUrl")}
              />

              <TextField
                label="LINK ENCURTADO"
                prefix="brev.ly/"
                placeholder="meu-link"
                autoComplete="off"
                error={form.formState.errors.shortCode?.message}
                {...form.register("shortCode")}
              />

              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  "Salvando..."
                ) : (
                  "Salvar link"
                )}
              </Button>
            </form>
          </SurfaceCard>

          <SurfaceCard className="links-card">
            <div className="links-card__saving-track" aria-hidden="true">
              <span
                className={`links-card__saving-indicator ${createMutation.isPending ? "links-card__saving-indicator--active" : ""}`.trim()}
              />
            </div>

            <header className="links-header">
              <h2 className="section-title section-title--sm">Meus links</h2>
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  exportMutation.reset()
                  exportMutation.mutate()
                }}
                disabled={exportMutation.isPending || links.length === 0}
              >
                {exportMutation.isPending ? (
                  <span className="button__content">
                    <CircleNotchIcon size={16} className="spin" />
                    Gerando...
                  </span>
                ) : (
                  <span className="button__content">
                    <DownloadSimpleIcon size={16} />
                    Baixar CSV
                  </span>
                )}
              </Button>
            </header>

            {linksQuery.isLoading ? (
              <div className="feedback-box">
                <CircleNotchIcon size={28} className="spin" />
              </div>
            ) : links.length === 0 ? (
              <div className="feedback-box">
                <LinkSimpleIcon size={32} weight="thin" />
                <p>Ainda não existem links cadastrados</p>
              </div>
            ) : (
              <SimpleBar autoHide={false} className="links-scroll-area" ref={linksScrollRef}>
                <ul className="links-list">
                  {links.map((link) => {
                    const isDeletingCurrentLink = deleteMutation.isPending && deleteMutation.variables === link.shortCode

                    return (
                      <li key={link.id} className="links-item">
                        <div className="links-item__main">
                          <a href={`/${link.shortCode}`} className="short-link" target="_blank" rel="noreferrer">
                            {buildShortUrlLabel(link.shortCode)}
                          </a>
                          <span className="original-link" title={link.originalUrl}>
                            {link.originalUrl}
                          </span>
                        </div>

                        <div className="links-item__meta">
                          <span className="access-count">{link.accessCount} acessos</span>

                          <IconButton
                            type="button"
                            aria-label="Copiar link"
                          onClick={() => {
                            void onCopy(link.shortCode)
                          }}
                        >
                          {copiedShortCode === link.shortCode ? <LinkIcon size={16} weight="bold" /> : <CopyIcon size={16} />}
                        </IconButton>

                          <IconButton
                            type="button"
                            aria-label="Deletar link"
                            onClick={() => {
                              onDelete(link.shortCode)
                            }}
                            disabled={deleteMutation.isPending}
                          >
                            {isDeletingCurrentLink ? <CircleNotchIcon size={16} className="spin" /> : <TrashIcon size={16} />}
                          </IconButton>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </SimpleBar>
            )}
          </SurfaceCard>
        </div>
      </div>
      <Snackbar
        visible={Boolean(snackbarState)}
        title={snackbarState?.title ?? ""}
        description={snackbarState?.description ?? ""}
        variant={snackbarState?.variant}
      />
    </main>
  )
}
