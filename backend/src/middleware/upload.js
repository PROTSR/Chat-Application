const multer = require('multer')

const MAX_FILE_SIZE = 25 * 1024 * 1024

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (req, file, cd) => {
        const image = file.mimetype.startsWith('image/')
        const video = file.mimetype.startsWith('video/')

        if (!image && !video) return cd(new Error("file should be either image or video"))
        cd(null, true)
    }
})

module.exports = upload