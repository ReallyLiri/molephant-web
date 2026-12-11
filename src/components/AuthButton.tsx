import { useState } from 'react'
import { LogIn, LogOut } from 'lucide-react'
import type { User } from 'firebase/auth'
import { useAuth } from '../auth/authContext'

function initials(user: User): string {
  const source = user.displayName || user.email || '?'
  const words = source.split(/[\s@._-]+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : source.slice(0, 2)).toUpperCase()
}

function Avatar({ user }: { user: User }) {
  const [imageFailed, setImageFailed] = useState(false)
  const label = user.displayName || user.email || 'מחובר'

  if (user.photoURL && !imageFailed) {
    return (
      <img
        src={user.photoURL}
        alt={label}
        title={label}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className="h-8 w-8 rounded-full object-cover sm:h-9 sm:w-9 ring-2 ring-honey/70 lg:h-13.5 lg:w-13.5"
      />
    )
  }

  return (
    <span
      title={label}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-full bg-berry sm:h-9 sm:w-9 text-xs font-bold lg:h-13.5 lg:w-13.5 lg:text-base text-cream ring-2 ring-honey/70"
    >
      {initials(user)}
    </span>
  )
}

const iconButton =
  'flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10 lg:h-15 lg:w-15 text-cream/80 transition hover:bg-cream/10 hover:text-honey'

export function AuthButton() {
  const { user, loading, signIn, signOut } = useAuth()

  if (loading) return null

  if (!user) {
    return (
      <button
        type="button"
        title="התחברות"
        aria-label="התחברות"
        onClick={() => signIn().catch((error) => console.error('Sign-in failed', error))}
        className={iconButton}
      >
        <LogIn className="h-5 w-5 lg:h-7.5 lg:w-7.5" aria-hidden="true" />
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1 lg:gap-2">
      <Avatar key={user.uid} user={user} />
      <button type="button" title="התנתקות" aria-label="התנתקות" onClick={() => signOut()} className={iconButton}>
        <LogOut className="h-5 w-5 lg:h-7.5 lg:w-7.5" aria-hidden="true" />
      </button>
    </div>
  )
}
