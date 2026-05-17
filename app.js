'use strict'

const express = require('express')
const { createServer } = require('node:http')
const { join } = require('node:path')
const { Server } = require('socket.io')

const Robot = require('./robot')

const app = express()
const httpServer = createServer(app)
// 显式禁止跨域请求（SEC-2）
const io = new Server(httpServer, {
  cors: { origin: false }
})

const robot = new Robot()

// 合法指令白名单（BUG-2：防止非法输入）
const VALID_COMMANDS = new Set(['forward', 'backward', 'left', 'right', 'stop'])

// 记录当前活跃操控者（BUG-1：避免多客户端断连误停车）
let activeController = null

// 静态文件服务：首页
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'))
})

// WebSocket 连接处理
io.on('connection', (socket) => {
  console.log('客户端已连接:', socket.id)

  // 监听控制指令
  socket.on('do', (msg) => {
    // 指令校验：仅接受白名单内的字符串指令（BUG-2）
    if (typeof msg !== 'string' || !VALID_COMMANDS.has(msg)) {
      return
    }

    console.log('收到指令:', msg)

    // 记录当前操控者（BUG-1）
    activeController = socket.id

    switch (msg) {
      case 'forward':
        robot.forward()
        break
      case 'backward':
        robot.backward()
        break
      case 'left':
        robot.left()
        break
      case 'right':
        robot.right()
        break
      case 'stop':
        robot.stop()
        activeController = null
        break
    }
  })

  socket.on('disconnect', () => {
    console.log('客户端已断开:', socket.id)
    // 仅当断开的是当前操控者时才停车（BUG-1）
    if (activeController === socket.id) {
      robot.stop()
      activeController = null
    }
  })
})

// 启动服务器
const PORT = process.env.PORT || 3000
httpServer.listen(PORT, () => {
  console.log(`服务器已启动: http://localhost:${PORT}`)
})

// 优雅退出：释放 GPIO 资源
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...')
  robot.destroy()
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\n正在关闭服务器...')
  robot.destroy()
  process.exit(0)
})
