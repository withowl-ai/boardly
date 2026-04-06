'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'

export interface PhoneConfig {
  id: string
  twilioPhoneNumber: string
  personalPhone: string
  gcsBucket: string
  twilioAccountSid?: string
}

export interface PhoneConfigInput {
  twilioAccountSid: string
  twilioAuthToken: string
  twilioPhoneNumber: string
  personalPhone: string
  gcsBucket: string
  gcsKeyJson: string
}

export interface CallLog {
  id: string
  toNumber: string
  fromNumber: string
  twilioCallSid: string | null
  direction: string
  status: string
  durationSeconds: number | null
  recordingUrl: string | null
  gcsPath: string | null
  transcript: string | null
  language: string | null
  startedAt: string
  endedAt: string | null
  createdAt: string
}

export function usePhoneConfig() {
  return useQuery<PhoneConfig | null>({
    queryKey: ['phone-config'],
    queryFn: () => api.get('/api/telephony/config'),
  })
}

export function useSavePhoneConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PhoneConfigInput) => api.post('/api/telephony/config', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['phone-config'] }),
  })
}

export function useTwilioToken() {
  return useQuery<{ token: string }>({
    queryKey: ['twilio-token'],
    queryFn: () => api.get('/api/telephony/token'),
    retry: false,
  })
}

export function useCalls() {
  return useQuery<CallLog[]>({
    queryKey: ['calls'],
    queryFn: () => api.get('/api/telephony/calls'),
  })
}

export function useDialCall() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (to: string) => api.post('/api/telephony/calls/dial', { to }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['calls'] }),
  })
}

export function useTranscribeCall() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.post(`/api/telephony/calls/${id}/transcribe`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['calls'] }),
  })
}
