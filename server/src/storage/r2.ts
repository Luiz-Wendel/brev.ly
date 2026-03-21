import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { NodeHttpHandler } from "@smithy/node-http-handler"
import { createReadStream } from "node:fs"

import { getCloudflareEnv } from "../env"

function buildR2Client() {
  const cloudflare = getCloudflareEnv()

  return {
    cloudflare,
    client: new S3Client({
      region: "auto",
      endpoint: `https://${cloudflare.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      forcePathStyle: true,
      maxAttempts: 1,
      requestHandler: new NodeHttpHandler({
        connectionTimeout: 5_000,
        requestTimeout: 30_000,
      }),
      credentials: {
        accessKeyId: cloudflare.CLOUDFLARE_ACCESS_KEY_ID,
        secretAccessKey: cloudflare.CLOUDFLARE_SECRET_ACCESS_KEY,
      },
    }),
  }
}

export async function uploadCsvToR2(filePath: string, fileName: string) {
  const { client, cloudflare } = buildR2Client()

  try {
    await client.send(
      new PutObjectCommand({
        Bucket: cloudflare.CLOUDFLARE_BUCKET,
        Key: fileName,
        Body: createReadStream(filePath),
        ContentType: "text/csv; charset=utf-8",
        ContentDisposition: `attachment; filename="${fileName}"`,
      }),
      {
        abortSignal: AbortSignal.timeout(30_000),
      },
    )
  } catch (error) {
    throw new Error("Failed to upload CSV to Cloudflare R2", {
      cause: error,
    })
  }

  const publicUrlBase = cloudflare.CLOUDFLARE_PUBLIC_URL.replace(/\/+$/, "")

  return `${publicUrlBase}/${fileName}`
}
