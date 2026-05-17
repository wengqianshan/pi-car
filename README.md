# 树莓派智能小车 🚗

![](./car.gif)

通过 Web 界面远程遥控树莓派小车，支持触摸、鼠标、键盘三种操控方式。

## 技术栈

- **服务端**: Express 5 + Socket.IO 4
- **硬件控制**: pigpio（BCM GPIO）
- **前端**: 原生 HTML/CSS/JS，深色主题控制面板

## 树莓派部署

### 1. 安装系统依赖

```bash
pnpm run setup
```

### 2. 安装 npm 依赖 & 编译原生模块

```bash
pnpm install
pnpm run rebuild
```

### 3. 启动

```bash
pnpm run start:pi
```

访问 `http://<树莓派IP>:3000/`

### 使用 PM2 后台运行（推荐）

```bash
# 启动守护进程
pnpm run pm2:start

# 查看日志
pnpm run pm2:logs

# 停止服务
pnpm run pm2:stop

# 设置开机自启
pnpm run pm2:startup
```

## 本地开发（Mac/Windows）

```bash
pnpm install
pnpm start
```

> pigpio 在非树莓派环境下会自动降级为模拟模式，Web 界面和 Socket.IO 通信可正常调试。

## 操控方式

| 方式 | 前进 | 后退 | 左转 | 右转 | 停止 |
|------|------|------|------|------|------|
| 键盘 | `W` / `↑` | `S` / `↓` | `A` / `←` | `D` / `→` | `Space` |
| 触摸/鼠标 | 按住方向键，松开自动停车 ||||

## GPIO 引脚对照

| 功能 | BCM 编号 | 物理引脚 |
|------|---------|---------|
| 左电机正转 | 17 | 11 |
| 左电机反转 | 18 | 12 |
| 右电机正转 | 23 | 16 |
| 右电机反转 | 24 | 18 |

> 如接线不同，修改 `robot.js` 中的 `PIN_CONFIG` 对象。
