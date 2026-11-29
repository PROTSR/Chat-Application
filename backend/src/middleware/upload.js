const multer = require('multer')

const MAX_FILE_SIZE = 25*1024*1024

const upload = multer({
    storage:multer.memoryStorage(),
    limits:{fileSize:MAX_FILE_SIZE},
    fileFilter:(req,file,cd)=>{
        const image = file.mimetype.startsWith('iamge/')
        const video = file.mimetype.startsWith('video/')

        if(!image && !video) return cb(new Error("file should be either image or video"))
        cb(null,true)
    }
})

module.exports=upload