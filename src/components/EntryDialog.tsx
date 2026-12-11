import { useEffect, useMemo, useState } from 'react'
import type { DragEvent, FormEvent, ReactNode } from 'react'
import {
  Brush,
  CalendarDays,
  Check,
  ImagePlus,
  LoaderCircle,
  MapPin,
  PenLine,
  RefreshCw,
  Sparkles,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../auth/authContext'
import { createEntry, fetchFieldOptions, generateImage, updateEntry } from '../services/entryService'
import type { Entry } from '../types/entry'
import { formatDisplayDate, parseDate, toDateString } from '../utils/dates'
import { loadLastUsed, saveLastUsed } from '../utils/lastUsed'
import { Calendar } from './Calendar'
import { Combobox } from './Combobox'
import { Modal } from './Modal'
import { Popover } from './Popover'

function today(): string {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function Field({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <label className="flex items-start gap-3 border-b border-cocoa/15 py-2 focus-within:border-ember" title={label}>
      <Icon className="mt-1 h-5 w-5 shrink-0 text-ember" aria-label={label} />
      {children}
    </label>
  )
}

const inputClass = 'w-full bg-transparent text-cocoa placeholder:text-cocoa/40 focus:outline-hidden'

export function EntryDialog({ entry, onClose }: { entry?: Entry; onClose: () => void }) {
  const { user } = useAuth()
  const [mode, setMode] = useState<'generate' | 'upload'>('generate')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [generatedFile, setGeneratedFile] = useState<File | null>(null)
  const [date, setDate] = useState(() => entry?.date ?? today())
  const [creator, setCreator] = useState(() => entry?.creator ?? loadLastUsed().creator ?? user?.displayName ?? '')
  const [description, setDescription] = useState(entry?.description ?? '')
  const [location, setLocation] = useState(() => entry?.location ?? loadLastUsed().location ?? '')
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [locations, setLocations] = useState<string[]>([])
  const [creators, setCreators] = useState<string[]>([])
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    let active = true
    fetchFieldOptions()
      .then((options) => {
        if (!active) return
        setLocations(options.locations)
        setCreators(options.creators)
      })
      .catch((optionsError) => console.warn('Failed to load field options', optionsError))
    return () => {
      active = false
    }
  }, [])

  const file = mode === 'generate' ? generatedFile : uploadedFile
  const generated = generatedFile !== null

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl],
  )

  const uploading = progress !== null
  const busy = uploading || generating
  const actionLabel = entry ? 'שמירה' : 'העלאה'

  const pickFile = (candidate: File | undefined) => {
    if (candidate && candidate.type.startsWith('image/')) {
      setUploadedFile(candidate)
      setError(null)
    }
  }

  const handleGenerate = async () => {
    const prompt = description.trim()
    if (!prompt || busy) return
    setError(null)
    setGenerating(true)
    try {
      setGeneratedFile(await generateImage(prompt))
    } catch (generationError) {
      console.error('Generation failed', generationError)
      setError(generationError instanceof Error ? generationError.message : String(generationError))
    } finally {
      setGenerating(false)
    }
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    pickFile(event.dataTransfer.files[0])
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if ((!entry && !file) || !user || busy) return
    setError(null)
    setProgress(0)
    const input = { date, creator: creator.trim(), description: description.trim(), location: location.trim() }
    try {
      if (entry) {
        await updateEntry(entry.id, input)
      } else if (file) {
        await createEntry(file, input, user.uid, setProgress)
      }
      saveLastUsed({ location: input.location, creator: input.creator })
      onClose()
    } catch (uploadError) {
      console.error('Upload failed', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : String(uploadError))
      setProgress(null)
    }
  }

  return (
    <Modal onClose={onClose} label={actionLabel} dismissible={false}>
      <form onSubmit={handleSubmit} className="relative w-[min(92vw,36rem)] bg-cream rounded-xs p-6 shadow-glow">
        <button
          type="button"
          title="סגירה"
          aria-label="סגירה"
          onClick={onClose}
          disabled={uploading}
          className="absolute -end-3 -top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-cream text-cocoa shadow-glow transition hover:bg-honey hover:text-night disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <span
          className="plaid absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 rounded-[2px] opacity-90 shadow-sm"
          aria-hidden="true"
        />
        {entry ? (
          <div className="aspect-4/3 overflow-hidden rounded-[2px] bg-parchment/60">
            <img src={entry.imageUrl} alt={entry.description} className="h-full w-full object-cover" />
          </div>
        ) : (
          <>
            <div role="tablist" className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-parchment/70 p-1">
              {(
                [
                  { value: 'generate', label: 'יצירה', icon: Sparkles },
                  { value: 'upload', label: 'העלאה', icon: Upload },
                ] as const
              ).map(({ value, label, icon: TabIcon }) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => {
                    setMode(value)
                    setError(null)
                  }}
                  disabled={busy}
                  className={`flex items-center justify-center gap-2 rounded-full py-1.5 text-sm transition disabled:cursor-not-allowed ${
                    mode === value ? 'bg-ember text-cream shadow-sm' : 'text-cocoa/70 hover:text-ember'
                  }`}
                >
                  <TabIcon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            {mode === 'generate' ? (
              <div role="tabpanel">
                <div className="mb-3 flex items-start gap-3 rounded-xs border-2 border-cocoa/30 bg-parchment/40 px-3 py-2 transition focus-within:border-ember focus-within:bg-cream" title="יצירת תמונה">
                  <Sparkles className="mt-1 h-5 w-5 shrink-0 text-ember" aria-label="יצירת תמונה" />
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={2000}
                    rows={2}
                    placeholder="תיאור לתמונה שתיווצר…"
                    disabled={busy}
                    className={`${inputClass} resize-none`}
                  />
                </div>
                <div className="flex aspect-4/3 items-center justify-center overflow-hidden rounded-[2px] border-2 border-dashed border-cocoa/25 bg-parchment/60">
                  {generating ? (
                    <LoaderCircle className="h-14 w-14 animate-spin text-ember/80" aria-label="יוצר תמונה" />
                  ) : previewUrl ? (
                    <img src={previewUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <button
                      type="button"
                      title="יצירה"
                      aria-label="יצירה"
                      onClick={handleGenerate}
                      disabled={!description.trim() || busy}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-honey text-night shadow-lantern transition hover:bg-ember hover:text-cream disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                    >
                      <Sparkles className="h-7 w-7" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {generated && (
                  <div className="mt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={!description.trim() || busy}
                      className="flex items-center gap-2 rounded-full bg-honey px-4 py-1.5 text-sm text-night transition hover:bg-ember hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      יצירה מחדש
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <label
                role="tabpanel"
                title="תמונה"
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`flex aspect-4/3 cursor-pointer items-center justify-center overflow-hidden rounded-[2px] border-2 border-dashed transition ${
                  dragging ? 'border-ember bg-honey/20' : 'border-cocoa/25 bg-parchment/60 hover:border-ember'
                }`}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus className="h-14 w-14 text-ember/80" aria-label="בחירת תמונה" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={busy}
                  onChange={(event) => pickFile(event.target.files?.[0])}
                />
              </label>
            )}
          </>
        )}

        <div className="mt-4">
          {(entry || mode === 'upload') && (
            <Field icon={PenLine} label="תיאור">
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={2000}
                rows={2}
                placeholder="…"
                disabled={busy}
                className={`${inputClass} resize-none`}
              />
            </Field>
          )}
          <div className="flex items-start gap-3 border-b border-cocoa/15 py-2" title="תאריך">
            <CalendarDays className="mt-1 h-5 w-5 shrink-0 text-ember" aria-label="תאריך" />
            <Popover
              label="תאריך"
              disabled={uploading}
              buttonClassName="text-cocoa transition hover:text-ember disabled:cursor-not-allowed"
              buttonContent={formatDisplayDate(date)}
            >
              {(close) => (
                <Calendar
                  mode="single"
                  required
                  selected={parseDate(date)}
                  defaultMonth={parseDate(date)}
                  onSelect={(selected) => {
                    setDate(toDateString(selected))
                    close()
                  }}
                />
              )}
            </Popover>
          </div>
          <Field icon={MapPin} label="מיקום">
            <Combobox
              value={location}
              onChange={setLocation}
              options={locations}
              maxLength={200}
              placeholder="מיקום"
              disabled={uploading}
            />
          </Field>
          <Field icon={Brush} label="יוצר">
            <Combobox
              value={creator}
              onChange={setCreator}
              options={creators}
              maxLength={200}
              placeholder="יוצר"
              disabled={uploading}
            />
          </Field>
        </div>

        {error && (
          <p className="mt-3 flex items-center gap-2 text-sm text-berry">
            <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-all">{error}</span>
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-3">
          {progress !== null && (
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-cocoa/10">
              <div className="plaid h-full transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          )}
          <button
            type="submit"
            title={actionLabel}
            aria-label={actionLabel}
            disabled={(!entry && !file) || busy}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-ember text-cream shadow-lantern transition hover:bg-berry disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {uploading ? (
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : entry ? (
              <Check className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Upload className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
