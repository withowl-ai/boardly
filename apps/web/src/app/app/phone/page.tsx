'use client'

import { useState, useEffect, useRef } from 'react'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { useCalls, useDialCall, useTranscribeCall, useTwilioToken } from '@/hooks/use-telephony'
import { Phone, PhoneOff, PhoneCall, Clock, History, Mic, Settings } from 'lucide-react'
import { Device } from '@twilio/voice-sdk'
import Link from 'next/link'

type CallStatus = 'idle' | 'connecting' | 'in-call' | 'ended'

export default function PhonePage() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [callStatus, setCallStatus] = useState<CallStatus>('idle')
  const [callDuration, setCallDuration] = useState(0)
  const { data: token } = useTwilioToken()
  const { data: calls, isLoading: callsLoading, refetch: refetchCalls } = useCalls()
  const dialCall = useDialCall()
  const transcribeCall = useTranscribeCall()
  const { toast } = useToast()

  const deviceRef = useRef<Device | null>(null)
  const currentCallRef = useRef<any>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (token?.token && !deviceRef.current) {
      try {
        const device = new Device(token.token, {
          logLevel: 1,
          codecPreferences: ['opus', 'pcmu'],
        })

        device.on('registered', () => {
          console.log('Twilio Device ready')
        })

        device.on('error', (error) => {
          console.error('Twilio Device error:', error)
          toast({ title: 'Device error', description: error.message, variant: 'destructive' })
        })

        device.register()
        deviceRef.current = device
      } catch (err: any) {
        console.error('Failed to initialize device:', err)
        toast({ title: 'Failed to initialize phone', variant: 'destructive' })
      }
    }

    return () => {
      if (deviceRef.current) {
        deviceRef.current.destroy()
        deviceRef.current = null
      }
    }
  }, [token, toast])

  const startTimer = () => {
    setCallDuration(0)
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1)
    }, 1000)
  }

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const handleBrowserCall = async () => {
    if (!deviceRef.current || !phoneNumber) {
      toast({ title: 'Enter a phone number', variant: 'destructive' })
      return
    }

    try {
      setCallStatus('connecting')
      const call = await deviceRef.current.connect({
        params: { To: phoneNumber },
      })

      currentCallRef.current = call

      call.on('accept', () => {
        setCallStatus('in-call')
        startTimer()
      })

      call.on('disconnect', () => {
        setCallStatus('ended')
        stopTimer()
        setTimeout(() => {
          setCallStatus('idle')
          refetchCalls()
        }, 2000)
      })

      call.on('cancel', () => {
        setCallStatus('idle')
        stopTimer()
      })
    } catch (err: any) {
      console.error('Call failed:', err)
      toast({ title: 'Call failed', description: err.message, variant: 'destructive' })
      setCallStatus('idle')
    }
  }

  const handleHangUp = () => {
    if (currentCallRef.current) {
      currentCallRef.current.disconnect()
      currentCallRef.current = null
    }
    stopTimer()
    setCallStatus('idle')
  }

  const handleServerCall = async () => {
    if (!phoneNumber) {
      toast({ title: 'Enter a phone number', variant: 'destructive' })
      return
    }

    try {
      await dialCall.mutateAsync(phoneNumber)
      toast({ title: 'Call initiated', description: 'Server-side call started' })
      setPhoneNumber('')
    } catch (err: any) {
      toast({ title: 'Call failed', description: err.message, variant: 'destructive' })
    }
  }

  const handleKeypadClick = (digit: string) => {
    setPhoneNumber((prev) => prev + digit)
  }

  const handleTranscribe = async (callId: string) => {
    try {
      await transcribeCall.mutateAsync(callId)
      toast({ title: 'Transcription started', description: 'Your call is being transcribed' })
    } catch (err: any) {
      toast({ title: 'Transcription failed', description: err.message, variant: 'destructive' })
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const keypadButtons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']

  return (
    <div className="min-h-screen">
      <Header title="Phone" breadcrumb="Telephony">
        <Link href="/app/phone/settings">
          <Button size="sm" variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </Link>
      </Header>

      <div className="p-6 lg:p-8 space-y-8">
        {/* Dialer Section */}
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Phone className="h-8 w-8 text-monday-purple" />
            <h1 className="text-3xl font-semibold text-[#323338] dark:text-[#F0F0F5]">
              Phone Dialer
            </h1>
          </div>

          <Card className="p-6">
            <div className="space-y-6">
              {/* Phone Number Input */}
              <div>
                <Input
                  type="tel"
                  placeholder="+1234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="text-2xl text-center h-14"
                  disabled={callStatus !== 'idle'}
                />
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
                {keypadButtons.map((digit) => (
                  <Button
                    key={digit}
                    variant="outline"
                    className="h-14 text-xl font-semibold"
                    onClick={() => handleKeypadClick(digit)}
                    disabled={callStatus !== 'idle'}
                  >
                    {digit}
                  </Button>
                ))}
              </div>

              {/* Call Status */}
              <div className="text-center">
                <Badge
                  variant={
                    callStatus === 'in-call'
                      ? 'default'
                      : callStatus === 'connecting'
                      ? 'secondary'
                      : 'outline'
                  }
                  className="text-sm px-4 py-2"
                >
                  {callStatus === 'idle' && 'Ready'}
                  {callStatus === 'connecting' && 'Connecting...'}
                  {callStatus === 'in-call' && (
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {formatDuration(callDuration)}
                    </span>
                  )}
                  {callStatus === 'ended' && 'Call Ended'}
                </Badge>
              </div>

              {/* Call Buttons */}
              <div className="flex gap-3 justify-center">
                {callStatus === 'idle' ? (
                  <>
                    <Button
                      onClick={handleBrowserCall}
                      className="bg-green-600 hover:bg-green-700 text-white"
                      size="lg"
                      disabled={!token}
                    >
                      <Phone className="h-5 w-5 mr-2" />
                      Call (Browser)
                    </Button>
                    <Button
                      onClick={handleServerCall}
                      variant="outline"
                      size="lg"
                    >
                      <PhoneCall className="h-5 w-5 mr-2" />
                      Call via Server
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleHangUp}
                    className="bg-red-600 hover:bg-red-700 text-white"
                    size="lg"
                  >
                    <PhoneOff className="h-5 w-5 mr-2" />
                    Hang Up
                  </Button>
                )}
              </div>

              {!token && (
                <p className="text-center text-sm text-[#676879]">
                  Please configure your phone settings to enable calling
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Call History Section */}
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <History className="h-8 w-8 text-monday-purple" />
            <h2 className="text-2xl font-semibold text-[#323338] dark:text-[#F0F0F5]">
              Call History
            </h2>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F5F6F8] dark:bg-[#1C1F3B]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-[#323338] dark:text-[#F0F0F5]">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-[#323338] dark:text-[#F0F0F5]">
                      To
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-[#323338] dark:text-[#F0F0F5]">
                      Duration
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-[#323338] dark:text-[#F0F0F5]">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-[#323338] dark:text-[#F0F0F5]">
                      Transcript
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {callsLoading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#676879]">
                        Loading...
                      </td>
                    </tr>
                  ) : !calls || calls.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#676879]">
                        No calls yet
                      </td>
                    </tr>
                  ) : (
                    calls.map((call) => (
                      <tr
                        key={call.id}
                        className="border-t border-[#E6E9EF] hover:bg-[#F5F6F8] dark:hover:bg-[#1C1F3B]/50"
                      >
                        <td className="px-4 py-3 text-sm text-[#323338] dark:text-[#F0F0F5]">
                          {formatDate(call.startedAt)}
                        </td>
                        <td className="px-4 py-3 text-sm text-[#323338] dark:text-[#F0F0F5]">
                          {call.toNumber}
                        </td>
                        <td className="px-4 py-3 text-sm text-[#323338] dark:text-[#F0F0F5]">
                          {call.durationSeconds
                            ? formatDuration(call.durationSeconds)
                            : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              call.status === 'completed'
                                ? 'default'
                                : call.status === 'initiated'
                                ? 'secondary'
                                : 'outline'
                            }
                          >
                            {call.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {call.transcript ? (
                            <div className="max-w-xs">
                              <p className="text-sm text-[#323338] dark:text-[#F0F0F5] truncate">
                                {call.transcript}
                              </p>
                              {call.language && (
                                <Badge variant="outline" className="mt-1 text-xs">
                                  {call.language}
                                </Badge>
                              )}
                            </div>
                          ) : call.gcsPath ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleTranscribe(call.id)}
                              disabled={transcribeCall.isPending}
                            >
                              <Mic className="h-3 w-3 mr-1" />
                              Transcribe
                            </Button>
                          ) : (
                            <span className="text-sm text-[#676879]">No recording</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
