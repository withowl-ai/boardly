'use client'

import { useState, useEffect } from 'react'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { usePhoneConfig, useSavePhoneConfig } from '@/hooks/use-telephony'
import { Settings, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function PhoneSettingsPage() {
  const { data: config, isLoading } = usePhoneConfig()
  const saveConfig = useSavePhoneConfig()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    twilioAccountSid: '',
    twilioAuthToken: '',
    twilioPhoneNumber: '',
    personalPhone: '',
    gcsBucket: '',
    gcsKeyJson: '',
  })

  useEffect(() => {
    if (config) {
      setFormData((prev) => ({
        ...prev,
        twilioAccountSid: config.twilioAccountSid || '',
        twilioPhoneNumber: config.twilioPhoneNumber,
        personalPhone: config.personalPhone,
        gcsBucket: config.gcsBucket,
      }))
    }
  }, [config])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await saveConfig.mutateAsync(formData)
      toast({ title: 'Configuration saved successfully' })
    } catch (err: any) {
      toast({
        title: 'Failed to save configuration',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen">
      <Header title="Phone Settings" breadcrumb="Telephony / Settings">
        <Link href="/app/phone">
          <Button size="sm" variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Phone
          </Button>
        </Link>
      </Header>

      <div className="p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Settings className="h-8 w-8 text-monday-purple" />
            <h1 className="text-3xl font-semibold text-[#323338] dark:text-[#F0F0F5]">
              Phone Configuration
            </h1>
          </div>

          {isLoading ? (
            <Card className="p-6">
              <p className="text-center text-[#676879]">Loading configuration...</p>
            </Card>
          ) : (
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Twilio Account SID */}
                <div>
                  <label className="block text-sm font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    Twilio Account SID
                  </label>
                  <Input
                    type="text"
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    value={formData.twilioAccountSid}
                    onChange={(e) => handleChange('twilioAccountSid', e.target.value)}
                    required
                  />
                  <p className="text-xs text-[#676879] mt-1">
                    Your Twilio Account SID from the Twilio Console
                  </p>
                </div>

                {/* Twilio Auth Token */}
                <div>
                  <label className="block text-sm font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    Twilio Auth Token
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter your Twilio Auth Token"
                    value={formData.twilioAuthToken}
                    onChange={(e) => handleChange('twilioAuthToken', e.target.value)}
                    required
                  />
                  <p className="text-xs text-[#676879] mt-1">
                    Your Twilio Auth Token (kept secure, never displayed)
                  </p>
                </div>

                {/* Twilio Phone Number */}
                <div>
                  <label className="block text-sm font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    Twilio Phone Number
                  </label>
                  <Input
                    type="tel"
                    placeholder="+1234567890"
                    value={formData.twilioPhoneNumber}
                    onChange={(e) => handleChange('twilioPhoneNumber', e.target.value)}
                    required
                  />
                  <p className="text-xs text-[#676879] mt-1">
                    Your Twilio phone number in E.164 format (e.g., +1234567890)
                  </p>
                </div>

                {/* Personal Phone Number */}
                <div>
                  <label className="block text-sm font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    Your Personal Phone Number
                  </label>
                  <Input
                    type="tel"
                    placeholder="+1234567890"
                    value={formData.personalPhone}
                    onChange={(e) => handleChange('personalPhone', e.target.value)}
                    required
                  />
                  <p className="text-xs text-[#676879] mt-1">
                    Your personal phone number for forwarding or identification
                  </p>
                </div>

                {/* GCS Bucket */}
                <div>
                  <label className="block text-sm font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    Google Cloud Storage Bucket
                  </label>
                  <Input
                    type="text"
                    placeholder="my-recordings-bucket"
                    value={formData.gcsBucket}
                    onChange={(e) => handleChange('gcsBucket', e.target.value)}
                    required
                  />
                  <p className="text-xs text-[#676879] mt-1">
                    GCS bucket name for storing call recordings
                  </p>
                </div>

                {/* GCS Service Account Key JSON */}
                <div>
                  <label className="block text-sm font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    GCS Service Account Key JSON
                  </label>
                  <textarea
                    className="w-full min-h-[150px] px-3 py-2 border border-[#E6E9EF] rounded-lg text-sm font-mono"
                    placeholder='{"type": "service_account", "project_id": "...", ...}'
                    value={formData.gcsKeyJson}
                    onChange={(e) => handleChange('gcsKeyJson', e.target.value)}
                    required
                  />
                  <p className="text-xs text-[#676879] mt-1">
                    Paste your Google Cloud Service Account JSON key here (with Storage and Speech-to-Text permissions)
                  </p>
                </div>

                {/* Submit Button */}
                <div className="flex gap-3 justify-end pt-4 border-t border-[#E6E9EF]">
                  <Link href="/app/phone">
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    className="bg-monday-purple hover:bg-monday-purple-hover text-white"
                    disabled={saveConfig.isPending}
                  >
                    {saveConfig.isPending ? 'Saving...' : 'Save Configuration'}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
