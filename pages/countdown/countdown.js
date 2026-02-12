Page({
  data: {
    countdowns: [],
    inputHours: '',
    inputMinutes: '',
    inputSeconds: '',
    timer: null
  },

  onLoad() {
    // 启动全局计时器
    this.data.timer = setInterval(() => {
      this.updateCountdowns()
    }, 100)
  },

  onUnload() {
    // 清理计时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  onInputHours(e) {
    this.setData({ inputHours: e.detail.value })
  },

  onInputMinutes(e) {
    this.setData({ inputMinutes: e.detail.value })
  },

  onInputSeconds(e) {
    this.setData({ inputSeconds: e.detail.value })
  },

  addCountdown() {
    const hours = parseInt(this.data.inputHours) || 0
    const minutes = parseInt(this.data.inputMinutes) || 0
    const seconds = parseInt(this.data.inputSeconds) || 0
    
    const totalSeconds = hours * 3600 + minutes * 60 + seconds
    
    if (totalSeconds <= 0) {
      wx.showToast({
        title: '请输入有效时间',
        icon: 'none'
      })
      return
    }

    const newCountdown = {
      id: Date.now(),
      totalTime: totalSeconds,
      remaining: totalSeconds,
      isRunning: false,
      displayTime: this.formatTime(totalSeconds)
    }

    this.setData({
      countdowns: [...this.data.countdowns, newCountdown],
      inputHours: '',
      inputMinutes: '',
      inputSeconds: ''
    })
  },

  deleteCountdown(e) {
    const id = e.currentTarget.dataset.id
    const countdowns = this.data.countdowns.filter(item => item.id !== id)
    this.setData({ countdowns })
  },

  toggleCountdown(e) {
    const id = e.currentTarget.dataset.id
    const countdowns = this.data.countdowns.map(item => {
      if (item.id === id) {
        // 如果已经结束，先重置
        if (item.remaining === 0) {
          return {
            ...item,
            remaining: item.totalTime,
            isRunning: true
          }
        }
        return { ...item, isRunning: !item.isRunning }
      }
      return item
    })
    this.setData({ countdowns })
  },

  resetCountdown(e) {
    const id = e.currentTarget.dataset.id
    const countdowns = this.data.countdowns.map(item => {
      if (item.id === id) {
        return {
          ...item,
          remaining: item.totalTime,
          isRunning: false,
          displayTime: this.formatTime(item.totalTime)
        }
      }
      return item
    })
    this.setData({ countdowns })
  },

  updateCountdowns() {
    let hasChanges = false
    const countdowns = this.data.countdowns.map(item => {
      if (item.isRunning && item.remaining > 0) {
        hasChanges = true
        const newRemaining = Math.max(0, item.remaining - 0.1)
        
        // 倒计时结束提醒
        if (newRemaining === 0 && item.remaining > 0) {
          wx.vibrateShort({ type: 'light' })
        }
        
        return {
          ...item,
          remaining: newRemaining,
          displayTime: this.formatTime(newRemaining),
          isRunning: newRemaining > 0
        }
      }
      return item
    })

    if (hasChanges) {
      this.setData({ countdowns })
    }
  },

  formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 10)
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`
  }
})
