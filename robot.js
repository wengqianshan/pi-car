'use strict'

// 模拟 Gpio 类，用于非树莓派环境的本地开发调试
class MockGpio {
  static OUTPUT = 1
  static INPUT = 0

  constructor (pin, options) {
    this.pin = pin
    this.level = 0
  }

  digitalWrite (level) {
    this.level = level
  }

  digitalRead () {
    return this.level
  }
}

// GPIO 引脚编号（BCM 编号）
// pigpio 使用 BCM 编号，旧版 rpio 使用的是物理引脚编号
// 物理引脚 11 -> BCM 17, 物理引脚 12 -> BCM 18
// 物理引脚 16 -> BCM 23, 物理引脚 18 -> BCM 24
const PIN_CONFIG = {
  LEFT_FORWARD: 17,   // 左电机正转（物理引脚 11）
  LEFT_BACKWARD: 18,  // 左电机反转（物理引脚 12）
  RIGHT_FORWARD: 23,  // 右电机正转（物理引脚 16）
  RIGHT_BACKWARD: 24  // 右电机反转（物理引脚 18）
}

class Robot {
  constructor () {
    // 尝试加载真实 pigpio，失败则降级为模拟模式
    // pigpio 的 require 不会抛错（内部已 catch），但 new Gpio() 时会崩溃
    let GpioClass
    let firstPin = null
    try {
      GpioClass = require('pigpio').Gpio
      // 测试实例化是否正常（在非树莓派环境下会抛出 TypeError）
      firstPin = new GpioClass(PIN_CONFIG.LEFT_FORWARD, { mode: GpioClass.OUTPUT })
      this.isMockMode = false
    } catch (err) {
      console.warn('⚠️  pigpio 不可用，启用模拟模式（仅打印日志，不操作硬件）')
      console.warn('   适用于 Mac/Windows 等非树莓派环境的本地开发调试')
      GpioClass = MockGpio
      this.isMockMode = true
    }

    // 初始化所有 GPIO 引脚为输出模式
    // leftForward 复用探测阶段已创建的实例（避免重复初始化同一个 GPIO）
    this.pins = {
      leftForward: firstPin || new GpioClass(PIN_CONFIG.LEFT_FORWARD, { mode: GpioClass.OUTPUT }),
      leftBackward: new GpioClass(PIN_CONFIG.LEFT_BACKWARD, { mode: GpioClass.OUTPUT }),
      rightForward: new GpioClass(PIN_CONFIG.RIGHT_FORWARD, { mode: GpioClass.OUTPUT }),
      rightBackward: new GpioClass(PIN_CONFIG.RIGHT_BACKWARD, { mode: GpioClass.OUTPUT })
    }

    // 初始化时所有引脚置低电平
    this.stop()
    console.log(this.isMockMode ? '🤖 机器人初始化完成（模拟模式）' : '🤖 机器人 GPIO 初始化完成')
  }

  // 前进：左右电机正转
  forward () {
    console.log('前进')
    this.pins.leftForward.digitalWrite(1)
    this.pins.leftBackward.digitalWrite(0)
    this.pins.rightForward.digitalWrite(1)
    this.pins.rightBackward.digitalWrite(0)
  }

  // 后退：左右电机反转
  backward () {
    console.log('后退')
    this.pins.leftForward.digitalWrite(0)
    this.pins.leftBackward.digitalWrite(1)
    this.pins.rightForward.digitalWrite(0)
    this.pins.rightBackward.digitalWrite(1)
  }

  // 左转：左电机反转，右电机正转
  left () {
    console.log('左转弯')
    this.pins.leftForward.digitalWrite(0)
    this.pins.leftBackward.digitalWrite(1)
    this.pins.rightForward.digitalWrite(1)
    this.pins.rightBackward.digitalWrite(0)
  }

  // 右转：左电机正转，右电机反转
  right () {
    console.log('右转弯')
    this.pins.leftForward.digitalWrite(1)
    this.pins.leftBackward.digitalWrite(0)
    this.pins.rightForward.digitalWrite(0)
    this.pins.rightBackward.digitalWrite(1)
  }

  // 停止：所有引脚置低电平
  stop () {
    console.log('停止')
    this.pins.leftForward.digitalWrite(0)
    this.pins.leftBackward.digitalWrite(0)
    this.pins.rightForward.digitalWrite(0)
    this.pins.rightBackward.digitalWrite(0)
  }

  // 销毁时释放 GPIO 资源（BUG-3：必须调用 pigpio.terminate() 释放 C 层 DMA 资源）
  destroy () {
    this.stop()
    if (!this.isMockMode) {
      try {
        require('pigpio').terminate()
      } catch (err) {
        // 清理失败不影响退出流程
      }
    }
    console.log('GPIO 资源已释放')
  }
}

module.exports = Robot
