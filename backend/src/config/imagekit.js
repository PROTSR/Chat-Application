const imagekit = require('@imagekit/nodejs')
const {toFile}=require('@imagekit/nodejs')

const imageKit = new imagekit({privateKey:process.env.IMAGEKIT_KEY})

function hasImagekitconfig(){
    return Boolean(process.env.IMAGEKIT_KEY)
}

function createFileName(originalName="upload"){
    const safeName = originalName.replace(/^a-zA-Z0-9._-/g,"_")
    return `chat-${Date.now()}-${safeName}`
}

async function uploadChatMedia(file){
    const fileName = createFileName(file.originalname)

    const result = await imageKit.files.upload({
        file:await toFile(file.buffer,fileName,{type:file.mimetype}),
        fileName,
        folder:'/chat'
    })

    return result.url
}


module.exports={uploadChatMedia,hasImagekitconfig}