import { CircleNotchIcon } from "@phosphor-icons/react"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"

import logoIconAsset from "../assets/vectors/logo-icon.svg"
import { NotFoundCard } from "../components/not-found-card"
import { getLinkByShortCode, incrementLinkAccess } from "../lib/api"
import { ApiError } from "../lib/http"

type RedirectState = {
  status: "loading" | "redirecting" | "not_found"
  originalUrl: string | null
}

export function RedirectPage() {
  const params = useParams<{ shortCode: string }>()
  const [state, setState] = useState<RedirectState>({
    status: "loading",
    originalUrl: null,
  })

  useEffect(() => {
    let timeoutId: number | undefined
    let mounted = true

    async function run() {
      const shortCode = params.shortCode
      if (!shortCode) {
        setState({ status: "not_found", originalUrl: null })
        return
      }

      try {
        const linkResponse = await getLinkByShortCode(shortCode)
        if (!mounted) {
          return
        }

        await incrementLinkAccess(shortCode)
        if (!mounted) {
          return
        }

        setState({
          status: "redirecting",
          originalUrl: linkResponse.link.originalUrl,
        })

        timeoutId = window.setTimeout(() => {
          window.location.assign(linkResponse.link.originalUrl)
        }, 1300)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setState({ status: "not_found", originalUrl: null })
          return
        }

        setState({ status: "not_found", originalUrl: null })
      }
    }

    void run()

    return () => {
      mounted = false
      if (timeoutId) {
        window.clearTimeout(timeoutId)
      }
    }
  }, [params.shortCode])

  if (state.status === "not_found") {
    return (
      <main className="page-wrapper page-wrapper--centered">
        <NotFoundCard />
      </main>
    )
  }

  return (
    <main className="page-wrapper page-wrapper--centered">
      <div className="feedback-card">
        <img src={logoIconAsset} alt="brev.ly" className="logo-icon" />
        <h1 className="feedback-card__title">Redirecionando...</h1>
        <p className="feedback-card__description">
          O link será aberto automaticamente em alguns instantes.
          {state.originalUrl ? (
            <>
              <br />
              Não foi redirecionado?
              <a href={state.originalUrl} className="feedback-card__link">
                {" "}
                Acesse aqui
              </a>
            </>
          ) : null}
        </p>
        {state.status === "loading" ? <CircleNotchIcon size={26} className="spin" /> : null}
      </div>
    </main>
  )
}
