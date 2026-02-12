Page({
  data: {
    inputLink: '',
    isLoading: false,
    loadingText: '',
    showProgress: false,
    progress: 0,
    progressText: '',
    videoUrl: '',
    videoCover: '',
    videoTitle: ''
  },

  onInputLink(e) {
    this.setData({
      inputLink: e.detail.value
    })
  },

  async startDownload() {
    const { inputLink } = this.data
    
    if (!inputLink.trim()) {
      wx.showToast({
        title: '请输入视频链接',
        icon: 'none'
      })
      return
    }

    // 验证链接格式
    const douyinPattern = /(v\.douyin\.com|www\.douyin\.com|www\.iesdouyin\.com)/
    if (!douyinPattern.test(inputLink)) {
      wx.showToast({
        title: '请检查链接是否有效',
        icon: 'none'
      })
      return
    }

    this.setData({
      isLoading: true,
      loadingText: '正在解析链接...',
      showProgress: true,
      progress: 10,
      progressText: '解析中...',
      videoUrl: '',
      videoCover: '',
      videoTitle: ''
    })

    try {
      // 调用云函数解析视频
      const result = await this.parseVideo(inputLink)
      
      if (result.code !== 0) {
        throw new Error(result.message || '解析失败')
      }

      this.setData({
        progress: 50,
        progressText: '解析成功，开始下载...',
        videoUrl: result.data.videoUrl,
        videoCover: result.data.cover,
        videoTitle: result.data.title
      })

      // 下载视频
      await this.downloadVideo(result.data.videoUrl, result.data.title)

    } catch (error) {
      console.error('下载失败:', error)
      wx.showToast({
        title: '请检查链接是否有效',
        icon: 'none',
        duration: 3000
      })
      
      this.setData({
        isLoading: false,
        showProgress: false
      })
    }
  },

  // 调用云函数解析视频
  parseVideo(link) {
    return new Promise((resolve, reject) => {
      wx.cloud.callFunction({
        name: 'douyin-parser',
        data: { link }
      }).then(res => {
        resolve(res.result)
      }).catch(err => {
        reject(err)
      })
    })
  },

  // 下载视频
  downloadVideo(videoUrl, title) {
    return new Promise((resolve, reject) => {
      // 生成文件名
      const now = new Date()
      const dateStr = now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0')
      const timeStr = String(now.getHours()).padStart(2, '0') +
        String(now.getMinutes()).padStart(2, '0') +
        String(now.getSeconds()).padStart(2, '0')
      const fileName = `抖音_${dateStr}_${timeStr}.mp4`

      this.setData({
        progress: 70,
        progressText: '正在下载视频...'
      })

      const downloadTask = wx.downloadFile({
        url: videoUrl,
        success: (res) => {
          if (res.statusCode === 200) {
            this.setData({
              progress: 90,
              progressText: '下载完成，保存中...'
            })
            
            // 保存到相册
            wx.saveVideoToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                this.setData({
                  progress: 100,
                  progressText: '保存成功！',
                  isLoading: false
                })
                
                wx.showToast({
                  title: '下载成功',
                  icon: 'success'
                })
                
                // 清理输入
                setTimeout(() => {
                  this.setData({
                    showProgress: false,
                    inputLink: ''
                  })
                }, 2000)
                
                resolve()
              },
              fail: (err) => {
                console.error('保存失败:', err)
                
                // 如果用户拒绝权限
                if (err.errMsg.includes('auth deny')) {
                  wx.showModal({
                    title: '需要权限',
                    content: '需要授权保存到相册权限才能下载视频',
                    success: (modalRes) => {
                      if (modalRes.confirm) {
                        wx.openSetting()
                      }
                    }
                  })
                } else {
                  wx.showToast({
                    title: '保存失败',
                    icon: 'none'
                  })
                }
                
                reject(err)
              }
            })
          } else {
            reject(new Error('下载失败'))
          }
        },
        fail: (err) => {
          reject(err)
        }
      })

      // 监听下载进度
      downloadTask.onProgressUpdate((res) => {
        const progress = 70 + Math.floor(res.progress * 0.2)
        this.setData({
          progress: progress,
          progressText: `下载中 ${res.progress}%`
        })
      })
    })
  },

  onLoad() {
    // 检查是否有相册权限
    wx.getSetting({
      success: (res) => {
        if (!res.authSetting['scope.writePhotosAlbum']) {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            fail: () => {
              // 用户拒绝授权，将在下载时再次请求
            }
          })
        }
      }
    })
  }
})
