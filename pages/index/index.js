Page({
  data: {
    userInfo: {
      avatarUrl: '',
      nickName: ''
    },
    tempUserInfo: {
      avatarUrl: '',
      nickName: ''
    },
    hasUserInfo: false,
    showModal: false
  },

  onLoad() {
    // 从本地存储读取用户信息
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.avatarUrl && userInfo.nickName) {
      this.setData({ 
        userInfo,
        hasUserInfo: true
      })
    }
  },

  // 显示设置弹窗
  showUserInfoModal() {
    this.setData({
      showModal: true,
      tempUserInfo: {
        avatarUrl: this.data.userInfo.avatarUrl,
        nickName: this.data.userInfo.nickName
      }
    })
  },

  // 隐藏弹窗
  hideModal() {
    this.setData({
      showModal: false
    })
  },

  // 选择头像
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({
      'tempUserInfo.avatarUrl': avatarUrl
    })
  },

  // 输入昵称
  onNickNameInput(e) {
    const { value } = e.detail
    this.setData({
      'tempUserInfo.nickName': value
    })
  },

  // 保存用户信息
  saveUserInfo() {
    const { tempUserInfo } = this.data
    
    // 验证
    if (!tempUserInfo.avatarUrl && !tempUserInfo.nickName) {
      wx.showToast({
        title: '请设置头像和昵称',
        icon: 'none'
      })
      return
    }
    
    if (!tempUserInfo.avatarUrl) {
      wx.showToast({
        title: '请选择头像',
        icon: 'none'
      })
      return
    }
    
    if (!tempUserInfo.nickName) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      })
      return
    }
    
    // 保存到本地
    wx.setStorageSync('userInfo', tempUserInfo)
    
    this.setData({
      userInfo: tempUserInfo,
      hasUserInfo: true,
      showModal: false
    })
    
    wx.showToast({
      title: '设置成功',
      icon: 'success'
    })
  },
  
  goToCalculator() {
    wx.navigateTo({
      url: '/pages/calculator/calculator'
    })
  },
  
  goToCountdown() {
    wx.navigateTo({
      url: '/pages/countdown/countdown'
    })
  },
  
  goToDouyinDownloader() {
    wx.navigateTo({
      url: '/pages/douyin-downloader/douyin-downloader'
    })
  }
})