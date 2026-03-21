import type { FastifyInstance } from "fastify"

import { createExportJob, getExportJobById } from "../services/export-jobs"

export async function exportRoutes(app: FastifyInstance) {
  app.post("/links/export", async (_, reply) => {
    const exportJob = createExportJob()

    return reply.status(202).send(exportJob)
  })

  app.get("/links/export/:jobId", async (request, reply) => {
    const { jobId } = request.params as { jobId: string }

    const exportJob = getExportJobById(jobId)
    if (!exportJob) {
      return reply.status(404).send({
        message: "Export job not found",
      })
    }

    return reply.send(exportJob)
  })
}
