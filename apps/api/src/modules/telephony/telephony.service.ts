import type { PrismaClient } from '@prisma/client'
import twilio from 'twilio'
import { Storage } from '@google-cloud/storage'
import speech from '@google-cloud/speech'

export class TelephonyService {
  constructor(private prisma: PrismaClient) {}

  async getConfig(userId: string) {
    const cfg = await this.prisma.phoneConfig.findUnique({
      where: { userId },
      select: {
        id: true,
        twilioPhoneNumber: true,
        personalPhone: true,
        gcsBucket: true,
        twilioAccountSid: true,
      },
    })
    return cfg ?? null
  }

  async saveConfig(userId: string, body: {
    twilioAccountSid: string
    twilioAuthToken: string
    twilioPhoneNumber: string
    personalPhone: string
    gcsBucket: string
    gcsKeyJson: string
  }) {
    const cfg = await this.prisma.phoneConfig.upsert({
      where: { userId },
      update: body,
      create: { userId, ...body },
    })
    return {
      id: cfg.id,
      twilioPhoneNumber: cfg.twilioPhoneNumber,
      personalPhone: cfg.personalPhone,
      gcsBucket: cfg.gcsBucket,
    }
  }

  async getTwilioToken(userId: string) {
    const cfg = await this.prisma.phoneConfig.findUnique({ where: { userId } })
    if (!cfg) return null

    const twimlAppSid = process.env.TWILIO_TWIML_APP_SID
    const apiKey = process.env.TWILIO_API_KEY
    const apiSecret = process.env.TWILIO_API_SECRET

    if (!apiKey || !apiSecret) {
      // Fallback: generate token using account credentials directly
      const AccessToken = twilio.jwt.AccessToken
      const VoiceGrant = AccessToken.VoiceGrant
      const voiceGrant = new VoiceGrant({ outgoingApplicationSid: twimlAppSid, incomingAllow: true })
      const token = new AccessToken(cfg.twilioAccountSid, cfg.twilioAccountSid, cfg.twilioAuthToken, { identity: userId })
      token.addGrant(voiceGrant)
      return token.toJwt()
    }

    const AccessToken = twilio.jwt.AccessToken
    const VoiceGrant = AccessToken.VoiceGrant
    const voiceGrant = new VoiceGrant({ outgoingApplicationSid: twimlAppSid, incomingAllow: true })
    const token = new AccessToken(cfg.twilioAccountSid, apiKey, apiSecret, { identity: userId })
    token.addGrant(voiceGrant)
    return token.toJwt()
  }

  getTwimlOutbound(to: string) {
    const VoiceResponse = twilio.twiml.VoiceResponse
    const twiml = new VoiceResponse()
    const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:3001'
    const dial = twiml.dial({
      record: 'record-from-answer-dual-channel',
      recordingStatusCallback: `${apiBaseUrl}/api/telephony/twiml/recording-status`,
      recordingStatusCallbackMethod: 'POST',
    })
    dial.number(to)
    return twiml.toString()
  }

  async handleRecordingStatus(body: {
    RecordingUrl?: string
    CallSid?: string
    RecordingDuration?: string
  }) {
    const { RecordingUrl, CallSid, RecordingDuration } = body
    if (!RecordingUrl || !CallSid) return

    const callLog = await this.prisma.callLog.findFirst({ where: { twilioCallSid: CallSid } })
    if (!callLog) return

    const cfg = await this.prisma.phoneConfig.findUnique({ where: { userId: callLog.userId } })
    if (!cfg) return

    try {
      const authHeader = 'Basic ' + Buffer.from(`${cfg.twilioAccountSid}:${cfg.twilioAuthToken}`).toString('base64')
      const resp = await fetch(`${RecordingUrl}.wav`, { headers: { Authorization: authHeader } })
      const audioBuffer = Buffer.from(await resp.arrayBuffer())

      const gcsKey = JSON.parse(cfg.gcsKeyJson)
      const storage = new Storage({ credentials: gcsKey })
      const gcsPath = `recordings/${callLog.userId}/${callLog.id}.wav`
      await storage.bucket(cfg.gcsBucket).file(gcsPath).save(audioBuffer, { contentType: 'audio/wav' })

      await this.prisma.callLog.update({
        where: { id: callLog.id },
        data: {
          gcsPath,
          durationSeconds: parseInt(RecordingDuration ?? '0'),
          status: 'completed',
          endedAt: new Date(),
        },
      })

      await this.runTranscription(callLog.id, audioBuffer, gcsKey)
    } catch (err) {
      console.error('Recording callback error:', err)
    }
  }

  async runTranscription(callLogId: string, audioBuffer: Buffer, gcsCredentials: Record<string, unknown>) {
    try {
      const client = new speech.SpeechClient({ credentials: gcsCredentials })
      const [response] = await client.recognize({
        audio: { content: audioBuffer.toString('base64') },
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 8000,
          languageCode: 'he-IL',
          alternativeLanguageCodes: ['en-US'],
          enableAutomaticPunctuation: true,
          enableSpeakerDiarization: true,
          diarizationSpeakerCount: 2,
          model: 'phone_call',
        },
      })
      const transcript = (response.results ?? [])
        .map((r: any) => r.alternatives?.[0]?.transcript ?? '')
        .join('\n')

      await this.prisma.callLog.update({
        where: { id: callLogId },
        data: { transcript, language: 'he-IL+en-US' },
      })
    } catch (err) {
      console.error('Transcription error:', err)
    }
  }

  async getCalls(userId: string) {
    return this.prisma.callLog.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: 50,
    })
  }

  async getCall(userId: string, id: string) {
    return this.prisma.callLog.findFirst({ where: { id, userId } })
  }

  async initiateCall(userId: string, to: string) {
    const cfg = await this.prisma.phoneConfig.findUnique({ where: { userId } })
    if (!cfg) throw new Error('Phone not configured')

    const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:3001'
    const client = twilio(cfg.twilioAccountSid, cfg.twilioAuthToken)
    const call = await client.calls.create({
      to,
      from: cfg.twilioPhoneNumber,
      url: `${apiBaseUrl}/api/telephony/twiml/outbound?to=${encodeURIComponent(to)}`,
      record: true,
      recordingStatusCallback: `${apiBaseUrl}/api/telephony/twiml/recording-status`,
      recordingStatusCallbackMethod: 'POST',
    })

    return this.prisma.callLog.create({
      data: {
        userId,
        toNumber: to,
        fromNumber: cfg.twilioPhoneNumber,
        twilioCallSid: call.sid,
        direction: 'outbound',
        status: 'initiated',
      },
    })
  }

  async transcribeCall(userId: string, callLogId: string) {
    const callLog = await this.prisma.callLog.findFirst({ where: { id: callLogId, userId } })
    if (!callLog?.gcsPath) throw new Error('Recording not found')

    const cfg = await this.prisma.phoneConfig.findUnique({ where: { userId } })
    if (!cfg) throw new Error('No config')

    const gcsKey = JSON.parse(cfg.gcsKeyJson)
    const storage = new Storage({ credentials: gcsKey })
    const [audioBuffer] = await storage.bucket(cfg.gcsBucket).file(callLog.gcsPath).download()
    await this.runTranscription(callLogId, audioBuffer, gcsKey)
    return this.prisma.callLog.findUnique({ where: { id: callLogId } })
  }
}
