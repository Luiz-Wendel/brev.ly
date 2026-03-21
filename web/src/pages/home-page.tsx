import { zodResolver } from "@hookform/resolvers/zod"
import {
  CircleNotch,
  Copy,
  DownloadSimple,
  Link as LinkIcon,
  LinkSimple,
  Trash,
} from "@phosphor-icons/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "../components/button"
import { IconButton } from "../components/icon-button"
import { Logo } from "../components/logo"
import { SurfaceCard } from "../components/surface-card"
import { TextField } from "../components/text-field"
import { createLink, deleteLink, exportLinksCsv, listLinks } from "../lib/api"
import { buildShortUrl, buildShortUrlLabel } from "../lib/config"
import { ApiError } from "../lib/http"

const shortCodePattern = /^[A-Za-z0-9_-]{3,24}$/

function extractShortCode(rawValue: string) {
  const trimmed = rawValue.trim()

  return trimmed
    .replace(/^https?:\/\/[^/]+\//i, "")
    .replace(/^brev\.ly\//i, "")
    .replace(/^\/+/, "")
}

const createLinkSchema = z.object({
  originalUrl: z.string().trim().url("Type a valid URL"),
  shortCode: z
    .string()
    .trim()
    .min(1, "Type a short link")
    .transform((value) => extractShortCode(value))
    .refine((value) => shortCodePattern.test(value), "Use 3-24 characters: letters, numbers, _ or -"),
})

type CreateLinkFormData = z.infer<typeof createLinkSchema>

export function HomePage() {
  const queryClient = useQueryClient()
  const [copiedShortCode, setCopiedShortCode] = useState<string | null>(null)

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
        form.setError("shortCode", {
          message: "This short link is already in use",
        })
      }
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteLink,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["links"] })
    },
  })

  const exportMutation = useMutation({
    mutationFn: exportLinksCsv,
    onSuccess: (response) => {
      window.open(response.file.url, "_blank", "noopener,noreferrer")
    },
  })

  const links = linksQuery.data?.links ?? []

  async function onCopy(shortCode: string) {
    await navigator.clipboard.writeText(buildShortUrl(shortCode))
    setCopiedShortCode(shortCode)
    window.setTimeout(() => {
      setCopiedShortCode((current) => (current === shortCode ? null : current))
    }, 1200)
  }

  return (
    <main className="page-wrapper">
      <div className="home-shell">
        <Logo />

        <div className="home-content">
          <SurfaceCard>
            <h1 className="section-title">Novo link</h1>

            <form
              className="link-form"
              onSubmit={form.handleSubmit((values) => {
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

              <Button type="submit" disabled={createMutation.isPending || !form.formState.isDirty}>
                {createMutation.isPending ? (
                  <span className="button__content">
                    <CircleNotch size={16} className="spin" />
                    Salvando...
                  </span>
                ) : (
                  "Salvar link"
                )}
              </Button>
            </form>
          </SurfaceCard>

          <SurfaceCard>
            <header className="links-header">
              <h2 className="section-title section-title--sm">Meus links</h2>
              <Button variant="secondary" type="button" onClick={() => exportMutation.mutate()} disabled={exportMutation.isPending || links.length === 0}>
                {exportMutation.isPending ? (
                  <span className="button__content">
                    <CircleNotch size={16} className="spin" />
                    Gerando...
                  </span>
                ) : (
                  <span className="button__content">
                    <DownloadSimple size={16} />
                    Baixar CSV
                  </span>
                )}
              </Button>
            </header>

            {linksQuery.isLoading ? (
              <div className="feedback-box">
                <CircleNotch size={28} className="spin" />
              </div>
            ) : links.length === 0 ? (
              <div className="feedback-box">
                <LinkSimple size={32} weight="thin" />
                <p>Ainda nao existem links cadastrados</p>
              </div>
            ) : (
              <ul className="links-list">
                {links.map((link) => {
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
                          {copiedShortCode === link.shortCode ? <LinkIcon size={16} weight="bold" /> : <Copy size={16} />}
                        </IconButton>

                        <IconButton
                          type="button"
                          aria-label="Deletar link"
                          onClick={() => {
                            deleteMutation.mutate(link.shortCode)
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending ? <CircleNotch size={16} className="spin" /> : <Trash size={16} />}
                        </IconButton>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </SurfaceCard>
        </div>
      </div>
    </main>
  )
}
