const express = require('express')
const http = require('http')
const {Server}= require('socket.io')

const app = express()

const server = http.createServer(app)

const io = new Server(server,{cors:{origin:[process.env.FRONTEND_URL]}})

const onlineSocketUsers = {}

function getReceiverSocketId(userId){
    return onlineSocketUsers[userId]
}

io.on("connection",(socket)=>{
    const userId = socket.handshake.query.userId

    if(userId) onlineSocketUsers[userId]=socket.id

    io.emit('getOnlineUsers',Object.keys(onlineSocketUsers))

    socket.on("disconnect",()=>{
        if(userId) delete onlineSocketUsers[userId]
        io.emit('getOnlineUsers',Objects.keys(onlineSocketUsers))
    })
})

module.exports = {app,io,server,getReceiverSocketId}