import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getStorage } from 'firebase-admin/storage'
import { defineSecret } from 'firebase-functions/params'
import { HttpsError, onCall } from 'firebase-functions/v2/https'
import OpenAI, { toFile } from 'openai'

initializeApp()

const openaiApiKey = defineSecret('OPENAI_API_KEY')
const styleCreator = 'מיה'
const styleImageCount = 3
const imageTypes = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
const promptTemplate = `Create a new image in the style of the attached images, according to following description:
{{description}}
{{images}}`

function extensionOf(path) {
  return path.split('.').pop()?.toLowerCase() ?? ''
}

function pickRandom(items, count) {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, count)
}

export const generateImage = onCall(
  { secrets: [openaiApiKey], timeoutSeconds: 300, memory: '1GiB' },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in required')
    const description = typeof request.data?.description === 'string' ? request.data.description.trim() : ''
    if (!description) throw new HttpsError('invalid-argument', 'Description required')

    const snapshot = await getFirestore().collection('entries').where('creator', '==', styleCreator).get()
    const paths = snapshot.docs
      .map((doc) => doc.get('storagePath'))
      .filter((path) => typeof path === 'string' && extensionOf(path) in imageTypes)
    if (paths.length < styleImageCount) {
      throw new HttpsError('failed-precondition', `Need at least ${styleImageCount} images by ${styleCreator}`)
    }

    const bucket = getStorage().bucket()
    const images = await Promise.all(
      pickRandom(paths, styleImageCount).map(async (path, index) => {
        const extension = extensionOf(path)
        const [contents] = await bucket.file(path).download()
        return toFile(contents, `style-${index + 1}.${extension}`, { type: imageTypes[extension] })
      }),
    )

    const prompt = promptTemplate
      .replace('{{description}}', description)
      .replace('{{images}}', images.map((image) => image.name).join('\n'))

    const openai = new OpenAI({ apiKey: openaiApiKey.value() })
    const result = await openai.images.edit({
      model: 'gpt-image-2.6-flare',
      image: images,
      prompt,
      size: 'auto',
      output_format: 'jpeg',
    })
    const image = result.data?.[0]?.b64_json
    if (!image) throw new HttpsError('internal', 'No image returned')
    return { image }
  },
)
