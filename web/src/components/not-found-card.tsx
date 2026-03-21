import notFoundImage from "../assets/vectors/not-found-404.svg"

export function NotFoundCard() {
  return (
    <div className="feedback-card">
      <img src={notFoundImage} alt="Erro 404" className="not-found-image" />
      <h1 className="feedback-card__title">Link nao encontrado</h1>
      <p className="feedback-card__description">
        O link que voce esta tentando acessar nao existe, foi removido ou e uma URL invalida. Saiba mais em
        <a href="/" className="feedback-card__link">
          {" "}
          brev.ly
        </a>
        .
      </p>
    </div>
  )
}
