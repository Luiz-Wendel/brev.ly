import cors from "@fastify/cors"
import Fastify from "fastify"
import { ZodError } from "zod"

import { exportRoutes } from "./routes/export"
import { healthRoutes } from "./routes/health"
import { linksRoutes } from "./routes/links"
import { redirectRoutes } from "./routes/redirect"

export async function buildApp() {
  const app = Fastify({ logger: true })

  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })

  await app.register(healthRoutes)
  await app.register(linksRoutes)
  await app.register(exportRoutes)
  await app.register(redirectRoutes)

  app.setErrorHandler((error, _, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        message: "Validation error",
        issues: error.issues,
      })
    }

    app.log.error(error)

    return reply.status(500).send({
      message: "Internal server error",
    })
  })

  return app
}
