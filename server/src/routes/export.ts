import type { FastifyInstance } from "fastify"

import { exportLinksToCsv } from "../services/export-links"

export async function exportRoutes(app: FastifyInstance) {
  app.post("/links/export", async (_, reply) => {
    const file = await exportLinksToCsv()

    return reply.status(201).send({
      file,
    })
  })
}
