import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { TelephonyService } from './telephony.service.js'
import { authenticate } from '../../hooks/authenticate.js'

const phoneConfigSchema = z.object({
  twilioAccountSid: z.string().min(1),
  twilioAuthToken: z.string().min(1),
  twilioPhoneNumber: z.string().min(1),
  personalPhone: z.string().min(1),
  gcsBucket: z.string().min(1),
  gcsKeyJson: z.string().min(1),
})

export default async function telephonyRoutes(app: FastifyInstance) {
  const svc = new TelephonyService(app.prisma)

  app.get('/telephony/config', { preHandler: [authenticate] }, async (req, reply) => {
    const cfg = await svc.getConfig(req.user.userId)
    return reply.send(cfg)
  })

  app.post('/telephony/config', { preHandler: [authenticate] }, async (req, reply) => {
    const body = phoneConfigSchema.parse(req.body)
    const result = await svc.saveConfig(req.user.userId, body)
    return reply.send(result)
  })

  app.get('/telephony/token', { preHandler: [authenticate] }, async (req, reply) => {
    const token = await svc.getTwilioToken(req.user.userId)
    if (!token) return reply.status(404).send({ error: 'Phone not configured' })
    return reply.send({ token })
  })

  // TwiML webhook — no auth (called by Twilio)
  app.post('/telephony/twiml/outbound', async (req, reply) => {
    const body = req.body as Record<string, string>
    const to = body.To ?? (req.query as Record<string, string>).to ?? ''
    const twiml = svc.getTwimlOutbound(to)
    reply.header('Content-Type', 'application/xml')
    return reply.send(twiml)
  })

  app.post('/telephony/twiml/recording-status', async (req, reply) => {
    await svc.handleRecordingStatus(req.body as Record<string, string>)
    return reply.send({ ok: true })
  })

  app.get('/telephony/calls', { preHandler: [authenticate] }, async (req, reply) => {
    const calls = await svc.getCalls(req.user.userId)
    return reply.send(calls)
  })

  app.get('/telephony/calls/:id', { preHandler: [authenticate] }, async (req, reply) => {
    const call = await svc.getCall(req.user.userId, (req.params as { id: string }).id)
    if (!call) return reply.status(404).send({ error: 'Not found' })
    return reply.send(call)
  })

  app.post('/telephony/calls/dial', { preHandler: [authenticate] }, async (req, reply) => {
    const { to } = z.object({ to: z.string() }).parse(req.body)
    try {
      const callLog = await svc.initiateCall(req.user.userId, to)
      return reply.send(callLog)
    } catch (err: any) {
      return reply.status(400).send({ error: err.message })
    }
  })

  app.post('/telephony/calls/:id/transcribe', { preHandler: [authenticate] }, async (req, reply) => {
    try {
      const result = await svc.transcribeCall(req.user.userId, (req.params as { id: string }).id)
      return reply.send(result)
    } catch (err: any) {
      return reply.status(400).send({ error: err.message })
    }
  })
}
