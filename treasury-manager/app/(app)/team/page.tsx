'use client'

import { useWallet } from '@solana/wallet-adapter-react'
import { useCallback, useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { CreateTeamForm } from './components/CreateTeamForm'
import { TeamInfo } from './components/TeamInfo'
import { MembersList } from './components/MembersList'

export default function TeamPage() {
  const { publicKey } = useWallet()
  const adminWallet = publicKey?.toString() ?? ''

  const [team, setTeam] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    if (!adminWallet) return
    try {
      const teamRes = await fetch(`/api/teams?adminWallet=${adminWallet}`)

      if (teamRes.ok) {
        const teamData = await teamRes.json()
        setTeam(teamData)

        const membersRes = await fetch(`/api/members?adminWallet=${adminWallet}`)
        if (membersRes.ok) {
          const data = await membersRes.json()
          setMembers(data.members)
        }
      } else {
        setTeam(null)
      }
    } finally {
      setLoading(false)
    }
  }, [adminWallet])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500">Loading team...</p>
      </div>
    </div>
  )

  if (!team) return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-md shadow-purple-500/20">
          <Users size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">Team</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Create your team to get started.</p>
        </div>
      </div>
      <CreateTeamForm />
    </div>
  )

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-md shadow-purple-500/20">
            <Users size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">Team</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manage members and treasury.</p>
          </div>
        </div>
      </div>

      <TeamInfo
        repoOwner={team.repoOwner}
        repoName={team.repoName}
        treasuryPda={team.treasuryPda}
        adminWallet={adminWallet}
        githubConnected={!!team.githubConnected}
        onInitialized={(pda) => {
          setTeam((prev: any) => ({ ...prev, treasuryPda: pda }))
        }}
      />
      <MembersList
        members={members}
        teamId={team.id}
        onMemberAdded={fetchData}
      />
    </div>
  )
}
