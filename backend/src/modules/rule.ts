import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()
export const ruleRouter = Router()

// Validation schemas
const createRuleSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['keyword', 'regex', 'field']),
  pattern: z.string().min(1),
  category: z.string().min(1),
  priority: z.number().int().min(0).max(100).default(0),
  enabled: z.boolean().default(true),
})

const updateRuleSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.enum(['keyword', 'regex', 'field']).optional(),
  pattern: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  priority: z.number().int().min(0).max(100).optional(),
  enabled: z.boolean().optional(),
})

const ruleQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  type: z.string().optional(),
  category: z.string().optional(),
  enabled: z.string().optional(),
})

// GET /api/v1/rules - List all rules
ruleRouter.get('/', async (req: Request, res: Response) => {
  const query = ruleQuerySchema.parse(req.query)
  const page = parseInt(query.page || '1')
  const limit = parseInt(query.limit || '50')
  const skip = (page - 1) * limit

  const where: any = {}
  if (query.type) where.type = query.type
  if (query.category) where.category = query.category
  if (query.enabled !== undefined) where.enabled = query.enabled === 'true'

  const [rules, total] = await Promise.all([
    prisma.ruleConfig.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
      skip,
      take: limit,
    }),
    prisma.ruleConfig.count({ where }),
  ])

  res.json({
    success: true,
    data: rules,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
})

// GET /api/v1/rules/:id - Get rule by ID
ruleRouter.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params

  const rule = await prisma.ruleConfig.findUnique({
    where: { id },
  })

  if (!rule) {
    return res.status(404).json({
      success: false,
      error: 'Rule not found',
    })
  }

  res.json({
    success: true,
    data: rule,
  })
})

// POST /api/v1/rules - Create new rule
ruleRouter.post('/', async (req: Request, res: Response) => {
  const data = createRuleSchema.parse(req.body)

  const rule = await prisma.ruleConfig.create({
    data,
  })

  res.status(201).json({
    success: true,
    data: rule,
    message: 'Rule created successfully',
  })
})

// PUT /api/v1/rules/:id - Update rule
ruleRouter.put('/:id', async (req: Request, res: Response) => {
  const { id } = req.params
  const data = updateRuleSchema.parse(req.body)

  const existingRule = await prisma.ruleConfig.findUnique({
    where: { id },
  })

  if (!existingRule) {
    return res.status(404).json({
      success: false,
      error: 'Rule not found',
    })
  }

  const rule = await prisma.ruleConfig.update({
    where: { id },
    data,
  })

  res.json({
    success: true,
    data: rule,
    message: 'Rule updated successfully',
  })
})

// DELETE /api/v1/rules/:id - Delete rule
ruleRouter.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params

  const rule = await prisma.ruleConfig.findUnique({
    where: { id },
  })

  if (!rule) {
    return res.status(404).json({
      success: false,
      error: 'Rule not found',
    })
  }

  await prisma.ruleConfig.delete({
    where: { id },
  })

  res.json({
    success: true,
    message: 'Rule deleted successfully',
  })
})
