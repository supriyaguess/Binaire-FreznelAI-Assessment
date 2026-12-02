import { initializeApp, FirebaseApp } from '@firebase/app'
import {
  getAuth,
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from '@firebase/auth'

try {
  process.loadEnvFile('.env')
} catch (err) {}

export class AuthService {
  app: FirebaseApp | null = null
  auth: Auth | null = null

  isConfigured() {
    return Boolean(process.env.FIREBASE_API_KEY && process.env.FIREBASE_AUTH_DOMAIN && process.env.FIREBASE_PROJECT_ID)
  }

  getAuthObject() {
    if (this.auth) return this.auth
    this.app = initializeApp({
      apiKey: process.env.FIREBASE_API_KEY,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN,
      projectId: process.env.FIREBASE_PROJECT_ID,
      appId: process.env.FIREBASE_APP_ID,
    })
    this.auth = getAuth(this.app)
    return this.auth
  }

  async signUp(email: string, password: string) {
    const result = await createUserWithEmailAndPassword(this.getAuthObject(), email, password)
    return result.user.email || email
  }

  async logIn(email: string, password: string) {
    const result = await signInWithEmailAndPassword(this.getAuthObject(), email, password)
    return result.user.email || email
  }

  async logOut() {
    if (this.auth) await signOut(this.auth)
  }

  friendlyError(err: unknown) {
    const code = (err as { code?: string }).code || ''
    if (code === 'auth/email-already-in-use') return 'This email is already registered. Press Ctrl+N to log in.'
    if (code === 'auth/invalid-email') return 'Email is not valid.'
    if (code === 'auth/weak-password') return 'Password is too weak (minimum 6 characters).'
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Wrong email or password.'
    }
    if (code === 'auth/operation-not-allowed') return 'Email/Password sign-in is not enabled in Firebase console.'
    if (code === 'auth/network-request-failed') return 'No internet connection.'
    if (code === 'auth/too-many-requests') return 'Too many tries. Please wait and try again.'
    if (code === 'auth/invalid-api-key' || code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.') {
      return 'Firebase API key is wrong. Check your .env file.'
    }
    return 'Something went wrong (' + (code || (err as Error).message) + ')'
  }
}
