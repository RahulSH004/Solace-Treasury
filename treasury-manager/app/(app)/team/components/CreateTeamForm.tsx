'use client'

import { signIn, useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function CreateTeamForm() {
  const { status } = useSession()

  return (
    <div className="flex items-center justify-center h-full">
      <Card className="w-full max-w-md border-purple-100">
        <CardHeader>
          <CardTitle className="text-lg">Create Your Team</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-500">
            Repository setup is unavailable until GitHub App installations are supported.
          </p>
          {status === 'unauthenticated' && (
            <Button onClick={() => signIn()}>Sign in</Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
