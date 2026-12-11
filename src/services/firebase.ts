import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getFunctions } from 'firebase/functions'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyDH5w7LGfKNJqVepIdwOXVgDl6ftPq2AZA',
  authDomain: 'molephant-web.firebaseapp.com',
  projectId: 'molephant-web',
  storageBucket: 'molephant-web.firebasestorage.app',
  messagingSenderId: '609642720982',
  appId: '1:609642720982:web:76518c76959fe0bb9e6377',
  measurementId: 'G-X7X9THGEHN',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const db = getFirestore(app)
export const storage = getStorage(app)
export const functions = getFunctions(app)

isSupported().then((supported) => {
  if (supported) getAnalytics(app)
})
