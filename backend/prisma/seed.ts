import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const rules = [
  {
    name: '看门狗复位检测',
    type: 'keyword',
    pattern: 'watchdog timeout',
    category: '看门狗复位',
    priority: 100,
    enabled: true,
  },
  {
    name: '数据中止检测',
    type: 'keyword',
    pattern: 'Data abort',
    category: '数据中止',
    priority: 100,
    enabled: true,
  },
  {
    name: '指令中止检测',
    type: 'keyword',
    pattern: 'Prefetch abort',
    category: '指令中止',
    priority: 100,
    enabled: true,
  },
  {
    name: '内存溢出检测',
    type: 'regex',
    pattern: 'Out of memory|OOM|memory allocation failed',
    category: '内存异常',
    priority: 90,
    enabled: true,
  },
  {
    name: '空指针异常',
    type: 'keyword',
    pattern: 'NULL pointer dereference',
    category: '内存异常',
    priority: 95,
    enabled: true,
  },
  {
    name: '驱动崩溃检测',
    type: 'regex',
    pattern: 'driver.*crash|driver.*error|driver.*fail',
    category: '驱动异常',
    priority: 85,
    enabled: true,
  },
  {
    name: '死锁检测',
    type: 'keyword',
    pattern: 'deadlock detected',
    category: '死锁检测',
    priority: 100,
    enabled: true,
  },
  {
    name: '电源异常检测',
    type: 'keyword',
    pattern: 'power failure',
    category: '电源异常',
    priority: 80,
    enabled: true,
  },
]

async function main() {
  console.log('Seeding rules...')

  // Clear existing rules
  await prisma.ruleConfig.deleteMany({})

  // Create all rules
  for (const rule of rules) {
    await prisma.ruleConfig.create({ data: rule })
    console.log(`Created rule: ${rule.name}`)
  }

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
