import express, { Application } from 'express'
import cors from 'cors'
import compression from 'compression'
import 'express-async-errors'
import { env } from './config/env'
import { errorHandler } from './middleware/errorHandler'
import { httpLogger } from './middleware/logger'
import { systemRouter } from './modules/system'
import { logRouter } from './modules/log'
import { ruleRouter } from './modules/rule'
import { clusterRouter } from './modules/cluster'
import { statsRouter } from './modules/stats'

export const createApp = (): Application => {
  const app = express()

  // HTTP request logging
  app.use(httpLogger)

  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN,
      credentials: env.CORS_ORIGIN !== '*',
    })
  )

  // Body parsing and compression
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  app.use(compression())

  // API routes - System & Health
  app.use(env.API_PREFIX, systemRouter)

  // API routes - Domain modules
  app.use(`${env.API_PREFIX}/v1/logs`, logRouter)
  app.use(`${env.API_PREFIX}/v1/rules`, ruleRouter)
  app.use(`${env.API_PREFIX}/v1/clusters`, clusterRouter)
  app.use(`${env.API_PREFIX}/v1/stats`, statsRouter)

  // Error handling
  app.use(errorHandler)

  return app
}
