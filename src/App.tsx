import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { AuthProvider } from './auth/AuthProvider'
import { useAuth } from './auth/authContext'
import { AuthButton } from './components/AuthButton'
import { Gallery } from './components/Gallery'
import { ElephantIcon, MoleIcon } from './components/Icons'
import { Sky } from './components/Sky'
import { EntryDialog } from './components/EntryDialog'

function Header({ onUpload }: { onUpload: () => void }) {
  const { user } = useAuth()

  return (
    <header className="mx-auto flex w-full items-center justify-between gap-2 px-3 py-5 sm:px-6 sm:py-6 lg:w-[85vw] lg:px-0 lg:py-9">
      <h1 className="flex min-w-0 select-none items-end gap-1.5 sm:gap-3 lg:gap-4">
        <ElephantIcon className="glow-icon h-9 w-10 shrink-0 text-honey sm:h-12 sm:w-14 lg:h-18 lg:w-21" aria-hidden="true" />
        <span className="glow-text font-hand text-[2rem] leading-none font-bold whitespace-nowrap text-honey sm:text-5xl lg:text-7xl">פיל וחולד</span>
        <MoleIcon className="glow-icon mb-0.5 h-4 w-10 shrink-0 text-honey sm:h-6 sm:w-15 lg:mb-1 lg:h-9 lg:w-22.5" aria-hidden="true" />
      </h1>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:gap-3">
        {user && (
          <button
            type="button"
            title="העלאה"
            aria-label="העלאה"
            onClick={onUpload}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-honey sm:h-11 sm:w-11 lg:h-16.5 lg:w-16.5 text-night shadow-lantern transition hover:scale-105 hover:bg-ember hover:text-cream"
          >
            <ImagePlus className="h-5 w-5 lg:h-7.5 lg:w-7.5" aria-hidden="true" />
          </button>
        )}
        <AuthButton />
      </div>
    </header>
  )
}

function Shell() {
  const [uploadOpen, setUploadOpen] = useState(false)

  return (
    <>
      <Sky />
      <Header onUpload={() => setUploadOpen(true)} />
      <div className="plaid h-2 w-full opacity-80 shadow-lg" aria-hidden="true" />
      <main className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:w-[85vw] lg:px-0">
        <Gallery />
      </main>
      {uploadOpen && <EntryDialog onClose={() => setUploadOpen(false)} />}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}
