'use client'

import { Header } from '@/components/header'
import { Plug } from 'lucide-react'

// Mock connector data
const connectors = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Get notifications and updates directly in your Slack channels',
    icon: '💬',
    connected: false,
    comingSoon: false,
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Sync issues and pull requests with your boards',
    icon: '🐙',
    connected: false,
    comingSoon: false,
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Import and sync tickets from Jira to Boardly',
    icon: '📋',
    connected: false,
    comingSoon: false,
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Attach files from Google Drive to your board items',
    icon: '📁',
    connected: false,
    comingSoon: false,
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Sync your Notion databases with Boardly boards',
    icon: '📝',
    connected: false,
    comingSoon: false,
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Connect your CRM data with project management',
    icon: '☁️',
    connected: false,
    comingSoon: true,
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    description: 'Manage marketing campaigns and track deals',
    icon: '🎯',
    connected: false,
    comingSoon: true,
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect Boardly with 5,000+ apps through Zapier',
    icon: '⚡',
    connected: false,
    comingSoon: false,
  },
]

export default function ConnectorsPage() {
  return (
    <div className="min-h-screen">
      <Header title="Connectors" breadcrumb="Integrations" />

      <div className="p-6 lg:p-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Plug className="h-8 w-8 text-monday-purple" />
            <h1 className="text-3xl font-semibold text-[#323338] dark:text-[#F0F0F5]">
              Connectors
            </h1>
          </div>
          <p className="text-[#676879] dark:text-[#9090A8] text-base">
            Connect your favorite tools to Boardly
          </p>
        </div>

        {/* Connectors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {connectors.map((connector) => (
            <div
              key={connector.id}
              className="bg-white dark:bg-[#17171F] rounded-lg monday-card-shadow overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6 flex flex-col h-full">
                {/* Icon and Badge Container */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-monday-purple/10 to-monday-info/10 flex items-center justify-center text-3xl">
                    {connector.icon}
                  </div>
                  {connector.comingSoon && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FDAB3D]/10 text-[#FDAB3D] border border-[#FDAB3D]/20">
                      Coming Soon
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 mb-4">
                  <h3 className="text-lg font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
                    {connector.name}
                  </h3>
                  <p className="text-sm text-[#676879] dark:text-[#9090A8] leading-relaxed">
                    {connector.description}
                  </p>
                </div>

                {/* Action Button */}
                <button
                  disabled={connector.comingSoon}
                  className={`w-full py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
                    connector.comingSoon
                      ? 'bg-[#E6E9EF] dark:bg-[#2A2A38] text-[#9699A6] dark:text-[#6D6D81] cursor-not-allowed'
                      : 'bg-monday-purple hover:bg-monday-purple-hover text-white shadow-sm hover:shadow-md'
                  }`}
                >
                  {connector.comingSoon ? 'Coming Soon' : 'Connect'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Help Section */}
        <div className="mt-12 max-w-3xl mx-auto">
          <div className="bg-gradient-to-br from-monday-purple/5 to-monday-info/5 dark:from-monday-purple/10 dark:to-monday-info/10 rounded-lg p-6 border border-monday-purple/10">
            <h3 className="text-lg font-semibold text-[#323338] dark:text-[#F0F0F5] mb-2">
              Need a custom integration?
            </h3>
            <p className="text-sm text-[#676879] dark:text-[#9090A8] mb-4">
              Can't find the tool you're looking for? Let us know and we'll consider adding it to our roadmap.
            </p>
            <button className="px-4 py-2 rounded-lg bg-white dark:bg-[#17171F] border border-[#E6E9EF] dark:border-[#2A2A38] text-monday-purple hover:border-monday-purple transition-colors font-medium text-sm">
              Request Integration
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
