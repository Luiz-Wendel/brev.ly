import { eq, sql } from "drizzle-orm"
import type { FastifyInstance } from "fastify"
import { z } from "zod"

import { db } from "../db/client"
import { linksTable } from "../db/schema"

const shortCodeParamsSchema = z.object({
  shortCode: z
    .string()
    .regex(/^[A-Za-z0-9_-]{3,24}$/, "shortCode must be 3-24 chars and use only letters, numbers, _ or -"),
})

export async function redirectRoutes(app: FastifyInstance) {
  app.get("/:shortCode", async (request, reply) => {
    const { shortCode } = shortCodeParamsSchema.parse(request.params)

    const [link] = await db
      .update(linksTable)
      .set({
        accessCount: sql`${linksTable.accessCount} + 1`,
      })
      .where(eq(linksTable.shortCode, shortCode))
      .returning({
        originalUrl: linksTable.originalUrl,
      })

    if (!link) {
      return reply.status(404).send({ message: "Link not found" })
    }

    return reply.redirect(link.originalUrl)
  })
}
