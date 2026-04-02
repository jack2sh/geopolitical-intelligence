import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

const prisma = new PrismaClient()
export const logRouter = Router()

// MinIO configuration (simplified - using local storage for now)
const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

// Validation schemas
const createLogSchema = z.object({
  fileName: z.string().min(1),
  filePath: z.string().min(1),
  fileSize: z.number().positive(),
  deviceModel: z.string().optional(),
  deviceSn: z.string().optional(),
  osVersion: z.string().optional(),
  resetTime: z.string().optional(),
  resetType: z.string().optional(),
})

const logQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  status: z.string().optional(),
  deviceModel: z.string().optional(),
  osVersion: z.string().optional(),
})

// GET /api/v1/logs - List all logs
logRouter.get('/', async (req: Request, res: Response) => {
  const query = logQuerySchema.parse(req.query)
  const page = parseInt(query.page || '1')
  const limit = parseInt(query.limit || '20')
  const skip = (page - 1) * limit

  const where: any = {}
  if (query.status) where.status = query.status
  if (query.deviceModel) where.deviceModel = query.deviceModel
  if (query.osVersion) where.osVersion = query.osVersion

  const [logs, total] = await Promise.all([
    prisma.logMetadata.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.logMetadata.count({ where }),
  ])

  res.json({
    success: true,
    data: logs.map(log => ({
      ...log,
      fileSize: Number(log.fileSize),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
})

// GET /api/v1/logs/:id - Get log by ID
logRouter.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params

  const log = await prisma.logMetadata.findUnique({
    where: { id },
    include: {
      analysisResult: true,
    },
  })

  if (!log) {
    return res.status(404).json({
      success: false,
      error: 'Log not found',
    })
  }

  res.json({
    success: true,
    data: {
      ...log,
      fileSize: Number(log.fileSize),
    },
  })
})

// POST /api/v1/logs/upload - Upload log file
logRouter.post('/upload', async (req: Request, res: Response) => {
  const form = formidable({
    uploadDir: UPLOAD_DIR,
    keepExtensions: true,
    maxFileSize: 500 * 1024 * 1024, // 500MB max
  })

  try {
    const [fields, files] = await form.parse(req)
    const uploadedFile = files.file?.[0]

    if (!uploadedFile) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
      })
    }

    // Generate unique file path
    const fileId = uuidv4()
    const fileExtension = path.extname(uploadedFile.originalFilename || '.log')
    const newFileName = `${fileId}${fileExtension}`
    const newFilePath = path.join(UPLOAD_DIR, newFileName)

    // Rename file to unique name
    fs.renameSync(uploadedFile.filepath, newFilePath)

    // Create log metadata
    const log = await prisma.logMetadata.create({
      data: {
        fileName: uploadedFile.originalFilename || newFileName,
        filePath: newFilePath,
        fileSize: BigInt(uploadedFile.size),
        deviceModel: fields.deviceModel?.[0] || null,
        deviceSn: fields.deviceSn?.[0] || null,
        osVersion: fields.osVersion?.[0] || null,
        resetTime: fields.resetTime?.[0] ? new Date(fields.resetTime[0]) : null,
        resetType: fields.resetType?.[0] || null,
        status: 'pending',
      },
    })

    res.json({
      success: true,
      data: {
        ...log,
        fileSize: Number(log.fileSize),
      },
      message: 'File uploaded successfully',
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Upload failed',
    })
  }
})

// POST /api/v1/logs - Create log metadata (JSON API)
logRouter.post('/', async (req: Request, res: Response) => {
  const data = createLogSchema.parse(req.body)

  const log = await prisma.logMetadata.create({
    data: {
      fileName: data.fileName,
      filePath: data.filePath,
      fileSize: BigInt(data.fileSize),
      deviceModel: data.deviceModel,
      deviceSn: data.deviceSn,
      osVersion: data.osVersion,
      resetTime: data.resetTime ? new Date(data.resetTime) : null,
      resetType: data.resetType,
      status: 'pending',
    },
  })

  res.status(201).json({
    success: true,
    data: {
      ...log,
      fileSize: Number(log.fileSize),
    },
  })
})

// GET /api/v1/logs/:id/result - Get analysis result
logRouter.get('/:id/result', async (req: Request, res: Response) => {
  const { id } = req.params

  const result = await prisma.analysisResult.findUnique({
    where: { logId: id },
    include: {
      logMetadata: true,
    },
  })

  if (!result) {
    return res.status(404).json({
      success: false,
      error: 'Analysis result not found',
    })
  }

  res.json({
    success: true,
    data: result,
  })
})

// DELETE /api/v1/logs/:id - Delete log
logRouter.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params

  const log = await prisma.logMetadata.findUnique({
    where: { id },
  })

  if (!log) {
    return res.status(404).json({
      success: false,
      error: 'Log not found',
    })
  }

  // Delete file from storage
  if (fs.existsSync(log.filePath)) {
    fs.unlinkSync(log.filePath)
  }

  // Delete from database (cascade will delete analysis result)
  await prisma.logMetadata.delete({
    where: { id },
  })

  res.json({
    success: true,
    message: 'Log deleted successfully',
  })
})
