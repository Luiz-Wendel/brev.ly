import notFoundImage from "../assets/vectors/not-found-404.svg"

export function NotFoundCard() {
  return (
    <div className="feedback-card feedback-card--not-found">
      <img src={notFoundImage} alt="Erro 404" className="not-found-image" />
      <h1 className="feedback-card__title feedback-card__title--not-found">Link não encontrado</h1>
      <p className="feedback-card__description feedback-card__description--not-found">
        O link que você está tentando acessar não existe, foi removido ou é uma URL inválida. Saiba mais em
        <a href="/" className="feedback-card__link">
          {" "}
          brev.ly
        </a>
        .
      </p>
    </div>
  )
}
