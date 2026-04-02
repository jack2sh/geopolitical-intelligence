import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()
export const statsRouter = Router()

// GET /api/v1/stats/overview - Get system overview statistics
statsRouter.get('/overview', async (req: Request, res: Response) => {
  // Get basic counts
  const [
    totalLogs,
    pendingLogs,
    processingLogs,
    successLogs,
    failedLogs,
    totalRules,
    enabledRules,
    totalClusters,
    recentLogs,
  ] = await Promise.all([
    prisma.logMetadata.count(),
    prisma.logMetadata.count({ where: { status: 'pending' } }),
    prisma.logMetadata.count({ where: { status: 'processing' } }),
    prisma.logMetadata.count({ where: { status: 'success' } }),
    prisma.logMetadata.count({ where: { status: 'failed' } }),
    prisma.ruleConfig.count(),
    prisma.ruleConfig.count({ where: { enabled: true } }),
    prisma.issueCluster.count(),
    prisma.logMetadata.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    }),
  ])

  // Get category distribution
  const categoryStats = await prisma.issueCluster.groupBy({
    by: ['category'],
    _count: { id: true },
    _sum: { count: true },
    orderBy: { _sum: { count: 'desc' } },
    take: 10,
  })

  // Calculate total storage size
  const uploadsDir = path.join(process.cwd(), 'uploads')
  let totalSize = 0
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir)
    for (const file of files) {
      const filePath = path.join(uploadsDir, file)
      const stats = fs.statSync(filePath)
      totalSize += stats.size
    }
  }

  res.json({
    success: true,
    data: {
      logs: {
        total: totalLogs,
        pending: pendingLogs,
        processing: processingLogs,
        success: successLogs,
        failed: failedLogs,
      },
      rules: {
        total: totalRules,
        enabled: enabledRules,
      },
      clusters: {
        total: totalClusters,
      },
      storage: {
        totalSize,
        totalSizeFormatted: formatBytes(totalSize),
      },
      categoryDistribution: categoryStats.map(c => ({
        category: c.category,
        count: c._sum.count || 0,
        instances: c._count.id,
      })),
      recentLogs: recentLogs.map(log => ({
        ...log,
        fileSize: Number(log.fileSize),
      })),
    },
  })
})

// GET /api/v1/stats/trends - Get trend data
statsRouter.get('/trends', async (req: Request, res: Response) => {
  const days = parseInt(req.query.days as string || '7')
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  // Get daily upload counts
  const logs = await prisma.logMetadata.findMany({
    where: {
      createdAt: {
        gte: startDate,
      },
    },
    select: {
      createdAt: true,
      status: true,
    },
  })

  // Group by date
  const dailyStats: Record<string, { uploads: number; success: number; failed: number }> = {}

  for (let i = 0; i < days; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    dailyStats[dateStr] = { uploads: 0, success: 0, failed: 0 }
  }

  logs.forEach(log => {
    const dateStr = log.createdAt.toISOString().split('T')[0]
    if (dailyStats[dateStr]) {
      dailyStats[dateStr].uploads++
      if (log.status === 'success') dailyStats[dateStr].success++
      if (log.status === 'failed') dailyStats[dateStr].failed++
    }
  })

  const trendData = Object.entries(dailyStats)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, stats]) => ({
      date,
      ...stats,
    }))

  res.json({
    success: true,
    data: trendData,
  })
})

// GET /api/v1/stats/devices - Get device statistics
statsRouter.get('/devices', async (req: Request, res: Response) => {
  const deviceStats = await prisma.logMetadata.groupBy({
    by: ['deviceModel'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 20,
  })

  res.json({
    success: true,
    data: deviceStats.map(d => ({
      deviceModel: d.deviceModel || 'Unknown',
      count: d._count.id,
    })),
  })
})

// GET /api/v1/stats/versions - Get version statistics
statsRouter.get('/versions', async (req: Request, res: Response) => {
  const versionStats = await prisma.logMetadata.groupBy({
    by: ['osVersion'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 20,
  })

  res.json({
    success: true,
    data: versionStats.map(v => ({
      osVersion: v.osVersion || 'Unknown',
      count: v._count.id,
    })),
  })
})

// Helper function to format bytes
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}
