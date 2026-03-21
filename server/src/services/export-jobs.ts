import { randomUUID } from "node:crypto"

import { exportLinksToCsv } from "./export-links"

type ExportJobStatus = "pending" | "processing" | "completed" | "failed"

type ExportJob = {
  id: string
  status: ExportJobStatus
  createdAt: string
  updatedAt: string
  fileName?: string
  url?: string
  error?: string
}

const jobs = new Map<string, ExportJob>()
const JOB_RETENTION_MS = 15 * 60 * 1000

function nowIso() {
  return new Date().toISOString()
}

function touchJob(job: ExportJob, update: Partial<ExportJob>) {
  const updatedJob: ExportJob = {
    ...job,
    ...update,
    updatedAt: nowIso(),
  }

  jobs.set(job.id, updatedJob)

  return updatedJob
}

function cleanupOldJobs() {
  const now = Date.now()

  for (const [jobId, job] of jobs.entries()) {
    const lastUpdate = new Date(job.updatedAt).getTime()

    if (now - lastUpdate > JOB_RETENTION_MS) {
      jobs.delete(jobId)
    }
  }
}

async function runExportJob(jobId: string) {
  const job = jobs.get(jobId)
  if (!job) {
    return
  }

  touchJob(job, {
    status: "processing",
    error: undefined,
  })

  try {
    const exportedFile = await exportLinksToCsv()

    touchJob(job, {
      status: "completed",
      fileName: exportedFile.fileName,
      url: exportedFile.url,
      error: undefined,
    })
  } catch (error) {
    touchJob(job, {
      status: "failed",
      error: error instanceof Error ? error.message : "Could not export CSV",
    })
  }
}

export function createExportJob() {
  cleanupOldJobs()

  const job: ExportJob = {
    id: randomUUID(),
    status: "pending",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }

  jobs.set(job.id, job)
  void runExportJob(job.id)

  return {
    job,
  }
}

export function getExportJobById(jobId: string) {
  cleanupOldJobs()

  const job = jobs.get(jobId)
  if (!job) {
    return null
  }

  return {
    job,
  }
}
