import React from 'react'
import { render } from 'ink'
import { SystemMonitor } from './api/SystemMonitor'
import { AuthService } from './auth/AuthService'
import { App } from './pages/App'

const monitor = new SystemMonitor()
const authService = new AuthService()

process.stdout.write('\x1b[?1049h\x1b[2J\x1b[H')

const app = render(<App authService={authService} monitor={monitor} />)

app.waitUntilExit().then(() => {
  process.stdout.write('\x1b[?1049l')
  process.exit(0)
})
