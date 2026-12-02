import React, { useState } from 'react'
import { AuthService } from '../auth/AuthService'
import { SystemMonitor } from '../api/SystemMonitor'
import { AuthScreen } from './AuthScreen'
import { Dashboard } from './Dashboard'

type Props = {
  authService: AuthService
  monitor: SystemMonitor
}

export function App({ authService, monitor }: Props) {
  const [userEmail, setUserEmail] = useState<string | null>(null)

  async function logout() {
    await authService.logOut()
    setUserEmail(null)
  }

  if (userEmail === null) {
    return <AuthScreen authService={authService} onLoggedIn={setUserEmail} />
  }
  return <Dashboard monitor={monitor} userEmail={userEmail} onLogout={logout} />
}
