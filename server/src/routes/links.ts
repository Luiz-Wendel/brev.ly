import { desc, eq, ilike, or, sql } from "drizzle-orm"
import type { FastifyInstance } from "fastify"
import { z } from "zod"

import { db } from "../db/client"
import { linksTable } from "../db/schema"

const shortCodeRegex = /^[A-Za-z0-9_-]{3,24}$/
const createLinkBodySchema = z.object({
  originalUrl: z.string().url(),
  shortCode: z
    .string()
    .regex(shortCodeRegex, "shortCode must be 3-24 chars and use only letters, numbers, _ or -")
    .optional(),
})

const listLinksQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().min(1).optional(),
})

const shortCodeParamsSchema = z.object({
  shortCode: z
    .string()
    .regex(shortCodeRegex, "shortCode must be 3-24 chars and use only letters, numbers, _ or -"),
})

function createRandomShortCode(length = 8) {
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("")
}

async function generateUniqueShortCode() {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = createRandomShortCode()
    const [existing] = await db
      .select({ id: linksTable.id })
      .from(linksTable)
      .where(eq(linksTable.shortCode, candidate))
      .limit(1)

    if (!existing) {
      return candidate
    }
  }

  throw new Error("Failed to generate unique short code")
}

export async function linksRoutes(app: FastifyInstance) {
  app.post("/links", async (request, reply) => {
    const body = createLinkBodySchema.parse(request.body)

    const shortCode = body.shortCode ?? (await generateUniqueShortCode())

    const [existingLink] = await db
      .select({ id: linksTable.id })
      .from(linksTable)
      .where(eq(linksTable.shortCode, shortCode))
      .limit(1)

    if (existingLink) {
      return reply.status(409).send({
        message: "Short URL already exists",
      })
    }

    const [createdLink] = await db
      .insert(linksTable)
      .values({
        originalUrl: body.originalUrl,
        shortCode,
      })
      .returning({
        id: linksTable.id,
        originalUrl: linksTable.originalUrl,
        shortCode: linksTable.shortCode,
        accessCount: linksTable.accessCount,
        createdAt: linksTable.createdAt,
      })

    return reply.status(201).send({
      link: createdLink,
    })
  })

  app.get("/links", async (request) => {
    const query = listLinksQuerySchema.parse(request.query)

    const offset = (query.page - 1) * query.pageSize
    const whereClause = query.search
      ? or(ilike(linksTable.shortCode, `%${query.search}%`), ilike(linksTable.originalUrl, `%${query.search}%`))
      : undefined

    const [links, [countResult]] = await Promise.all([
      db
        .select({
          id: linksTable.id,
          originalUrl: linksTable.originalUrl,
          shortCode: linksTable.shortCode,
          accessCount: linksTable.accessCount,
          createdAt: linksTable.createdAt,
        })
        .from(linksTable)
        .where(whereClause)
        .orderBy(desc(linksTable.createdAt))
        .limit(query.pageSize)
        .offset(offset),
      db
        .select({
          total: sql<number>`count(*)::int`,
        })
        .from(linksTable)
        .where(whereClause),
    ])

    return {
      page: query.page,
      pageSize: query.pageSize,
      total: countResult.total,
      links,
    }
  })

  app.get("/links/:shortCode", async (request, reply) => {
    const { shortCode } = shortCodeParamsSchema.parse(request.params)

    const [link] = await db
      .select({
        id: linksTable.id,
        originalUrl: linksTable.originalUrl,
        shortCode: linksTable.shortCode,
        accessCount: linksTable.accessCount,
        createdAt: linksTable.createdAt,
      })
      .from(linksTable)
      .where(eq(linksTable.shortCode, shortCode))
      .limit(1)

    if (!link) {
      return reply.status(404).send({ message: "Link not found" })
    }

    return {
      link,
    }
  })

  app.post("/links/:shortCode/access", async (request, reply) => {
    const { shortCode } = shortCodeParamsSchema.parse(request.params)

    const [updatedLink] = await db
      .update(linksTable)
      .set({
        accessCount: sql`${linksTable.accessCount} + 1`,
      })
      .where(eq(linksTable.shortCode, shortCode))
      .returning({
        id: linksTable.id,
        shortCode: linksTable.shortCode,
        accessCount: linksTable.accessCount,
      })

    if (!updatedLink) {
      return reply.status(404).send({ message: "Link not found" })
    }

    return {
      link: updatedLink,
    }
  })

  app.delete("/links/:shortCode", async (request, reply) => {
    const { shortCode } = shortCodeParamsSchema.parse(request.params)

    const [deletedLink] = await db
      .delete(linksTable)
      .where(eq(linksTable.shortCode, shortCode))
      .returning({ id: linksTable.id })

    if (!deletedLink) {
      return reply.status(404).send({ message: "Link not found" })
    }

    return reply.status(204).send()
  })
}
