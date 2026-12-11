import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage'
import { db, functions, storage } from './firebase'
import type { Entry, EntryInput } from '../types/entry'

const entriesCollection = collection(db, 'entries')
const generateImageCallable = httpsCallable<{ description: string }, { image: string }>(functions, 'generateImage', {
  timeout: 300000,
})

export function subscribeToEntries(onChange: (entries: Entry[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(entriesCollection, orderBy('date', 'desc')),
    (snapshot) => onChange(snapshot.docs.map((doc) => ({ ...(doc.data() as Omit<Entry, 'id'>), id: doc.id }))),
    onError,
  )
}

function distinctSorted(values: (string | undefined)[]): string[] {
  const present = values.map((value) => value?.trim()).filter((value): value is string => Boolean(value))
  return [...new Set(present)].sort((a, b) => a.localeCompare(b, 'he'))
}

export async function fetchFieldOptions(): Promise<{ locations: string[]; creators: string[] }> {
  const snapshot = await getDocs(entriesCollection)
  const entries = snapshot.docs.map((doc) => doc.data() as Partial<Entry>)
  return {
    locations: distinctSorted(entries.map((entry) => entry.location)),
    creators: distinctSorted(entries.map((entry) => entry.creator)),
  }
}

export async function createEntry(
  file: File,
  input: EntryInput,
  uploaderUid: string,
  onProgress: (fraction: number) => void,
) {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const storagePath = `images/${uploaderUid}/${crypto.randomUUID()}.${extension}`
  const task = uploadBytesResumable(ref(storage, storagePath), file, { contentType: file.type })
  task.on('state_changed', (snapshot) => onProgress(snapshot.bytesTransferred / snapshot.totalBytes))
  await task
  const imageUrl = await getDownloadURL(task.snapshot.ref)
  await addDoc(entriesCollection, {
    ...input,
    imageUrl,
    storagePath,
    uploaderUid,
    createdAt: serverTimestamp(),
  })
}

export async function updateEntry(id: string, input: EntryInput) {
  await updateDoc(doc(entriesCollection, id), { ...input })
}

export async function deleteEntry(entry: Entry) {
  await deleteDoc(doc(entriesCollection, entry.id))
  await deleteObject(ref(storage, entry.storagePath)).catch((error) =>
    console.warn('Failed to delete image file', entry.storagePath, error),
  )
}

export async function generateImage(description: string): Promise<File> {
  const { data } = await generateImageCallable({ description })
  const bytes = Uint8Array.from(atob(data.image), (char) => char.charCodeAt(0))
  return new File([bytes], 'generated.jpg', { type: 'image/jpeg' })
}
