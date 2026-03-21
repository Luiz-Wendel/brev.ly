import { and, asc, eq, gt, or, type SQL } from "drizzle-orm"
import { randomUUID } from "node:crypto"
import { createWriteStream } from "node:fs"
import { unlink } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { db } from "../db/client"
import { linksTable } from "../db/schema"
import { uploadCsvToR2 } from "../storage/r2"

const EXPORT_BATCH_SIZE = 500

function toCsvValue(value: string | number | Date) {
  const raw = value instanceof Date ? value.toISOString() : String(value)
  return `"${raw.replaceAll('"', '""')}"`
}

async function writeLine(stream: ReturnType<typeof createWriteStream>, line: string) {
  if (stream.write(line)) {
    return
  }

  await new Promise<void>((resolve) => {
    stream.once("drain", () => resolve())
  })
}

async function closeStream(stream: ReturnType<typeof createWriteStream>) {
  await new Promise<void>((resolve, reject) => {
    stream.on("error", reject)
    stream.end(() => resolve())
  })
}

export async function exportLinksToCsv() {
  const fileName = `${randomUUID()}.csv`
  const filePath = join(tmpdir(), fileName)

  const stream = createWriteStream(filePath, {
    encoding: "utf8",
  })

  await writeLine(stream, "original_url,short_url,access_count,created_at\n")

  let cursorCreatedAt: Date | null = null
  let cursorId: string | null = null

  try {
    while (true) {
      const cursorClause: SQL | undefined =
        cursorCreatedAt && cursorId
          ? or(
              gt(linksTable.createdAt, cursorCreatedAt),
              and(eq(linksTable.createdAt, cursorCreatedAt), gt(linksTable.id, cursorId)),
            )
          : undefined

      const rows: Array<{
        id: string
        originalUrl: string
        shortCode: string
        accessCount: number
        createdAt: Date
      }> = await db
        .select({
          id: linksTable.id,
          originalUrl: linksTable.originalUrl,
          shortCode: linksTable.shortCode,
          accessCount: linksTable.accessCount,
          createdAt: linksTable.createdAt,
        })
        .from(linksTable)
        .where(cursorClause)
        .orderBy(asc(linksTable.createdAt), asc(linksTable.id))
        .limit(EXPORT_BATCH_SIZE)

      if (rows.length === 0) {
        break
      }

      for (const row of rows) {
        const line = [
          toCsvValue(row.originalUrl),
          toCsvValue(row.shortCode),
          toCsvValue(row.accessCount),
          toCsvValue(row.createdAt),
        ].join(",")

        await writeLine(stream, `${line}\n`)
      }

      const lastRow: (typeof rows)[number] | undefined = rows.at(-1)
      if (!lastRow) {
        break
      }

      cursorCreatedAt = lastRow.createdAt
      cursorId = lastRow.id
    }

    await closeStream(stream)

    const url = await uploadCsvToR2(filePath, fileName)

    return {
      fileName,
      url,
    }
  } finally {
    await unlink(filePath).catch(() => {})
  }
}
