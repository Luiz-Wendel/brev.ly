import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { createReadStream } from "node:fs"

import { getCloudflareEnv } from "../env"

function buildR2Client() {
  const cloudflare = getCloudflareEnv()

  return {
    cloudflare,
    client: new S3Client({
      region: "auto",
      endpoint: `https://${cloudflare.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: cloudflare.CLOUDFLARE_ACCESS_KEY_ID,
        secretAccessKey: cloudflare.CLOUDFLARE_SECRET_ACCESS_KEY,
      },
    }),
  }
}

export async function uploadCsvToR2(filePath: string, fileName: string) {
  const { client, cloudflare } = buildR2Client()

  await client.send(
    new PutObjectCommand({
      Bucket: cloudflare.CLOUDFLARE_BUCKET,
      Key: fileName,
      Body: createReadStream(filePath),
      ContentType: "text/csv; charset=utf-8",
    }),
  )

  const publicUrlBase = cloudflare.CLOUDFLARE_PUBLIC_URL.replace(/\/+$/, "")

  return `${publicUrlBase}/${fileName}`
}
