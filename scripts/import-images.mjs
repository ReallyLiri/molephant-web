import { execSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const projectId = 'molephant-web'
const bucket = 'molephant-web.firebasestorage.app'
const sourceDir = process.argv[2]

if (!sourceDir) {
  console.error('Usage: node scripts/import-images.mjs <directory>')
  process.exit(1)
}

const token = execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim()
const headers = { Authorization: `Bearer ${token}`, 'x-goog-user-project': projectId }
const documentsUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`

async function documentExists(id) {
  const response = await fetch(`${documentsUrl}/entries/${id}`, { headers })
  if (response.status === 404) return false
  if (!response.ok) throw new Error(`Lookup ${id} failed: ${response.status} ${await response.text()}`)
  return true
}

async function uploadImage(filePath, storagePath) {
  const downloadToken = randomUUID()
  const boundary = `boundary-${randomUUID()}`
  const metadata = {
    name: storagePath,
    contentType: 'image/jpeg',
    metadata: { firebaseStorageDownloadTokens: downloadToken },
  }
  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: image/jpeg\r\n\r\n`,
    ),
    await readFile(filePath),
    Buffer.from(`\r\n--${boundary}--`),
  ])
  const response = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
  if (!response.ok) throw new Error(`Upload ${storagePath} failed: ${response.status} ${await response.text()}`)
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(storagePath)}?alt=media&token=${downloadToken}`
}

async function createDocument(id, fields) {
  const response = await fetch(`${documentsUrl}/entries?documentId=${id}`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  })
  if (!response.ok) throw new Error(`Create ${id} failed: ${response.status} ${await response.text()}`)
}

const files = (await readdir(sourceDir)).filter((name) => /\.jpe?g$/i.test(name)).sort()
let imported = 0
let skipped = 0

for (const name of files) {
  const match = name.match(/(\d{4}-\d{2}-\d{2})/)
  if (!match) {
    console.warn(`No date in file name, skipping: ${name}`)
    skipped++
    continue
  }
  const id = `import-${createHash('sha256').update(name).digest('hex').slice(0, 20)}`
  if (await documentExists(id)) {
    console.log(`Exists, skipping: ${name}`)
    skipped++
    continue
  }
  const storagePath = `images/import/${id}.jpeg`
  const imageUrl = await uploadImage(path.join(sourceDir, name), storagePath)
  await createDocument(id, {
    imageUrl: { stringValue: imageUrl },
    storagePath: { stringValue: storagePath },
    date: { stringValue: match[1] },
    creator: { stringValue: '' },
    description: { stringValue: '' },
    location: { stringValue: '' },
    uploaderUid: { stringValue: 'import' },
    createdAt: { timestampValue: new Date().toISOString() },
  })
  imported++
  console.log(`Imported ${match[1]}: ${name}`)
}

console.log(`Done: ${imported} imported, ${skipped} skipped`)
