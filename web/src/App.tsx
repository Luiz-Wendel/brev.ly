import { Route, Routes } from "react-router-dom"

import { HomePage } from "./pages/home-page"
import { NotFoundPage } from "./pages/not-found-page"
import { RedirectPage } from "./pages/redirect-page"

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/:shortCode" element={<RedirectPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
