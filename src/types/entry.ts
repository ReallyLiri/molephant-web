export interface Entry {
  id: string
  imageUrl: string
  storagePath: string
  date: string
  creator: string
  description: string
  location: string
  uploaderUid: string
}

export type EntryInput = Pick<Entry, 'date' | 'creator' | 'description' | 'location'>
