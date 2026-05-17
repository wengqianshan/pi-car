module.exports = {
  apps: [{
    name: 'pi-car',
    script: 'app.js',
    // 树莓派单核，不使用 cluster 模式
    instances: 1,
    exec_mode: 'fork',
    // 崩溃后自动重启
    autorestart: true,
    max_restarts: 10,
    restart_delay: 3000,
    // 内存超限自动重启（树莓派 2B 内存有限）
    max_memory_restart: '200M',
    // 监听文件变化自动重启（开发时可开启）
    watch: false,
    // 环境变量
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
