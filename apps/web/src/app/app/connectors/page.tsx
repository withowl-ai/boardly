'use client'

import { useState } from 'react'
import { Header } from '@/components/header'
import {
  Plug,
  Slack,
  Github,
  Database,
  FileText,
  Book,
  Zap,
  Cloud,
  CheckCircle2,
} from 'lucide-react'

interface Integration {
  id: string
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  connected: boolean
}

const integrations: Integration[] = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Get notifications and updates directly in your Slack workspace',
    icon: Slack,
    color: '#E01E5A',
    connected: false,
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Sync your repositories and track development progress',
    icon: Github,
    color: '#6E40C9',
    connected: true,
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Connect your Jira issues and synchronize project updates',
    icon: Database,
    color: '#0052CC',
    connected: false,
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Attach files from Google Drive to your boards and items',
    icon: FileText,
    color: '#4285F4',
    connected: true,
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Sync your Notion pages and databases with your workspace',
    icon: Book,
    color: '#000000',
    connected: false,
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Automate workflows with 5000+ app integrations',
    icon: Zap,
    color: '#FF4A00',
    connected: false,
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Connect your CRM data and sync customer information',
    icon: Cloud,
    color: '#00A1E0',
    connected: false,
  },
]

export default function ConnectorsPage() {
  const [connectedApps, setConnectedApps] = useState<Set<string>>(
    new Set(integrations.filter((i) => i.connected).map((i) => i.id))
  )

  const toggleConnection = (id: string) => {
    setConnectedApps((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const connectedCount = connectedApps.size
  const totalCount = integrations.length

  return (
    <div className="min-h-screen">
      <Header title="Integrations" breadcrumb="Manage connections" />

      <div className="p-6 lg:p-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Plug className="h-8 w-8 text-monday-purple" />
            <h1 className="text-3xl font-semibold text-[#323338] dark:text-[#F0F0F5]">
              Integrations
            </h1>
          </div>
          <p className="text-[#676879] dark:text-[#9090A8] text-base">
            Connect your favorite tools and streamline your workflow
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-monday-purple/10 dark:bg-monday-purple/20 rounded-lg">
            <CheckCircle2 className="h-4 w-4 text-monday-purple" />
            <span className="text-sm font-medium text-[#323338] dark:text-[#F0F0F5]">
              {connectedCount} of {totalCount} integrations connected
            </span>
          </div>
        </div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {integrations.map((integration) => {
            const Icon = integration.icon
            const isConnected = connectedApps.has(integration.id)

            return (
              <div
                key={integration.id}
                className="relative group bg-white dark:bg-[#17171F] rounded-lg monday-card-shadow hover:shadow-lg transition-all duration-200 p-6 flex flex-col border border-transparent hover:border-monday-purple/20"
              >
                {/* Icon and Connected Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor:
                        integration.name === 'Notion'
                          ? '#F6F7FB'
                          : `${integration.color}20`,
                    }}
                  >
                    <Icon
                      className="h-6 w-6"
                      style={{
                        color:
                          integration.name === 'Notion'
                            ? '#000000'
                            : integration.color,
                      }}
                    />
                  </div>
                  {isConnected && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-[#00C875]/10 rounded-full">
                      <CheckCircle2 className="h-3 w-3 text-[#00C875]" />
                      <span className="text-xs font-medium text-[#00C875]">
                        Connected
                      </span>
                    </div>
                  )}
                </div>

                {/* Name and Description */}
                <div className="flex-1 mb-4">
                  <h3 className="text-lg font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    {integration.name}
                  </h3>
                  <p className="text-sm text-[#676879] dark:text-[#9090A8] leading-relaxed">
                    {integration.description}
                  </p>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => toggleConnection(integration.id)}
                  className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${
                    isConnected
                      ? 'bg-[#F6F7FB] dark:bg-[#2A2A38] text-[#676879] dark:text-[#9090A8] hover:bg-[#E6E9EF] dark:hover:bg-[#35354A]'
                      : 'bg-monday-purple text-white hover:bg-monday-purple-hover shadow-sm'
                  }`}
                >
                  {isConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            )
          })}
        </div>

        {/* Help Text */}
        <div className="mt-12 text-center">
          <p className="text-sm text-[#676879] dark:text-[#9090A8]">
            Need help setting up an integration?{' '}
            <a
              href="#"
              className="text-monday-purple hover:text-monday-purple-hover font-medium"
            >
              View documentation
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
