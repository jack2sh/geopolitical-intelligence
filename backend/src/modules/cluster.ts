import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()
export const clusterRouter = Router()

// Validation schemas
const clusterQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  category: z.string().optional(),
  minCount: z.string().optional(),
})

// GET /api/v1/clusters - List all clusters
clusterRouter.get('/', async (req: Request, res: Response) => {
  const query = clusterQuerySchema.parse(req.query)
  const page = parseInt(query.page || '1')
  const limit = parseInt(query.limit || '20')
  const skip = (page - 1) * limit

  const where: any = {}
  if (query.category) where.category = query.category
  if (query.minCount) where.count = { gte: parseInt(query.minCount) }

  const [clusters, total] = await Promise.all([
    prisma.issueCluster.findMany({
      where,
      orderBy: { count: 'desc' },
      skip,
      take: limit,
    }),
    prisma.issueCluster.count({ where }),
  ])

  res.json({
    success: true,
    data: clusters,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
})

// GET /api/v1/clusters/:id - Get cluster by ID
clusterRouter.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params

  const cluster = await prisma.issueCluster.findUnique({
    where: { id },
  })

  if (!cluster) {
    return res.status(404).json({
      success: false,
      error: 'Cluster not found',
    })
  }

  res.json({
    success: true,
    data: cluster,
  })
})

// GET /api/v1/clusters/:id/logs - Get logs in cluster
clusterRouter.get('/:id/logs', async (req: Request, res: Response) => {
  const { id } = req.params
  const page = parseInt(req.query.page as string || '1')
  const limit = parseInt(req.query.limit as string || '20')
  const skip = (page - 1) * limit

  const cluster = await prisma.issueCluster.findUnique({
    where: { id },
  })

  if (!cluster) {
    return res.status(404).json({
      success: false,
      error: 'Cluster not found',
    })
  }

  const [logs, total] = await Promise.all([
    prisma.analysisResult.findMany({
      where: { clusterId: id },
      include: {
        logMetadata: true,
      },
      skip,
      take: limit,
    }),
    prisma.analysisResult.count({
      where: { clusterId: id },
    }),
  ])

  res.json({
    success: true,
    data: logs.map(r => ({
      ...r.logMetadata,
      analysisResult: r,
      fileSize: Number(r.logMetadata.fileSize),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
})
