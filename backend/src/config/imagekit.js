

const ImageKit = require('@imagekit/nodejs')
const { toFile } = ImageKit

let imageKitClient = null

function hasImagekitconfig() {
    return Boolean(process.env.IMAGEKIT_KEY)
}

function getImagekitClient() {
    if (!hasImagekitconfig()) {
        throw new Error('imagekit not configured')
    }
    if (!imageKitClient) {
        imageKitClient = new ImageKit({ privateKey: process.env.IMAGEKIT_KEY })
    }
    return imageKitClient
}

function createFilename(originalName = 'upload') {
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_')
    return `chat-${Date.now()}-${safeName}`
}

async function uploadChatMedia(file) {
    if (!file || !file.buffer) throw new Error('invalid file')

    const fileName = createFilename(file.originalname)
    const Client = getImagekitClient()

    const result = await Client.files.upload({
        file: await toFile(file.buffer, fileName, { type: file.mimetype }),
        fileName,
        folder: '/chat'
    })

    return result.url
}

module.exports = { uploadChatMedia, hasImagekitconfig }