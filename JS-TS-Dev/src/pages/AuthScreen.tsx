import React, { useState } from 'react'
import { Box, Text, useInput } from 'ink'
import { AuthService } from '../auth/AuthService'
import { useTerminalSize } from '../hooks/useTerminalSize'
import { colors } from '../utils/colors'

type Props = {
  authService: AuthService
  onLoggedIn: (email: string) => void
}

export function AuthScreen({ authService, onLoggedIn }: Props) {
  const { cols, rows } = useTerminalSize()
  const [mode, setMode] = useState<'signup' | 'login'>('signup')
  const [field, setField] = useState(0)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const configured = authService.isConfigured()

  async function submit() {
    if (!configured) {
      setError('Firebase is not set up. Copy .env.example to .env and fill it.')
      return
    }
    if (email.trim() === '' || password === '') {
      setError('Please fill email and password.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const userEmail =
        mode === 'signup' ? await authService.signUp(email.trim(), password) : await authService.logIn(email.trim(), password)
      onLoggedIn(userEmail)
    } catch (err) {
      setError(authService.friendlyError(err))
      setBusy(false)
    }
  }

  useInput((input, key) => {
    if (busy) return
    if (key.ctrl && input === 'n') {
      setMode(mode === 'signup' ? 'login' : 'signup')
      setError('')
    } else if (key.tab || key.downArrow) {
      setField((field + 1) % 2)
    } else if (key.upArrow) {
      setField((field + 1) % 2)
    } else if (key.return) {
      if (field === 0) setField(1)
      else submit()
    } else if (key.backspace || key.delete) {
      if (field === 0) setEmail(email.slice(0, -1))
      else setPassword(password.slice(0, -1))
    } else if (input && !key.ctrl && !key.meta) {
      if (field === 0) setEmail(email + input)
      else setPassword(password + input)
    }
  })

  const boxW = Math.min(52, cols - 2)
  const title = mode === 'signup' ? 'Sign up' : 'Log in'

  return (
    <Box width={cols} height={rows - 1} justifyContent="center" alignItems="center">
      <Box flexDirection="column" width={boxW} borderStyle="round" borderColor={colors.cpu} paddingX={2} paddingY={1}>
        <Text bold color="#ffffff">System Tasks Viewer</Text>
        <Text color={colors.gray}>{title}</Text>
        <Text> </Text>
        <Text color={field === 0 ? colors.cpu : colors.gray}>Email</Text>
        <Text>{email + (field === 0 ? '_' : '')}</Text>
        <Text> </Text>
        <Text color={field === 1 ? colors.cpu : colors.gray}>Password</Text>
        <Text>{'*'.repeat(password.length) + (field === 1 ? '_' : '')}</Text>
        <Text> </Text>
        {busy && <Text color="yellow">Please wait...</Text>}
        {error !== '' && <Text color="red">{error}</Text>}
        {!configured && <Text color="yellow">Firebase keys missing in .env</Text>}
        <Text> </Text>
        <Text color={colors.gray}>Tab: next field   Enter: submit</Text>
        <Text color={colors.gray}>Ctrl+N: {mode === 'signup' ? 'go to log in' : 'go to sign up'}   Ctrl+C: exit</Text>
      </Box>
    </Box>
  )
}
