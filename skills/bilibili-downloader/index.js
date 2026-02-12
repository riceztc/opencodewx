const { Builder, By, until } = require('selenium-webdriver');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const chrome = require('selenium-webdriver/chrome');
const ffmpeg = require('fluent-ffmpeg');

class BilibiliDownloader {
  constructor(txtFilePath, outputDir, options = {}) {
    this.txtFilePath = txtFilePath;
    this.outputDir = outputDir || './downloads';
    this.driver = null;
    // 音频转换配置
    this.shouldConvertToMp3 = options.convertToMp3 !== false; // 默认开启转换
    this.deleteVideoAfterConvert = options.deleteVideoAfterConvert !== false; // 默认删除原视频
  }

  async init() {
    console.log('正在启动Chrome浏览器...');
    
    const options = new chrome.Options();
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--disable-blink-features=AutomationControlled');
    options.addArguments('--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    this.driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();
    
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async getVideoInfo(url) {
    console.log(`正在访问: ${url}`);
    await this.driver.get(url);
    
    await this.driver.wait(until.titleContains('bilibili'), 15000);
    
    await this.driver.sleep(8000);
    
    const title = await this.driver.getTitle();
    const cleanTitle = title.replace(' - 哔哩哔哩', '').trim();
    
    console.log(`视频标题: ${cleanTitle}`);
    
    // 等待页面加载和视频播放
    await this.driver.sleep(10000);

    // 直接从 window.__playinfo__ 读取
    const mediaUrls = await this.driver.executeScript(() => {
      try {
        if (window.__playinfo__ && window.__playinfo__.data && window.__playinfo__.data.dash) {
          const dash = window.__playinfo__.data.dash;
          const result = {};
          // 获取视频 URL
          if (dash.video && dash.video.length > 0) {
            result.videoUrl = dash.video[0].baseUrl || dash.video[0].base_url;
          }
          // 获取音频 URL
          if (dash.audio && dash.audio.length > 0) {
            result.audioUrl = dash.audio[0].baseUrl || dash.audio[0].base_url;
          }
          return result;
        }
      } catch (e) {
        console.error('解析视频地址失败:', e);
      }
      return null;
    });
    
    if (!mediaUrls || (!mediaUrls.videoUrl && !mediaUrls.audioUrl)) {
      throw new Error('无法获取视频或音频地址，视频可能需要登录或为付费内容');
    }

    // 如果只获取到音频（某些只有音频的视频）
    if (!mediaUrls.videoUrl && mediaUrls.audioUrl) {
      console.log(`仅获取到音频流`);
      return {
        title: cleanTitle,
        videoUrl: null,
        audioUrl: mediaUrls.audioUrl
      };
    }

    console.log(`视频地址: ${mediaUrls.videoUrl}`);
    console.log(`音频地址: ${mediaUrls.audioUrl}`);

    return {
      title: cleanTitle,
      videoUrl: mediaUrls.videoUrl,
      audioUrl: mediaUrls.audioUrl
    };
  }

  /**
   * 下载单个文件（视频或音频）
   * @param {string} url - 下载 URL
   * @param {string} filepath - 保存路径
   * @returns {Promise<string>} 文件路径
   */
  async downloadFile(url, filepath) {
    console.log(`开始下载: ${path.basename(filepath)}`);

    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      headers: {
        'Referer': 'https://www.bilibili.com/',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Origin': 'https://www.bilibili.com',
        'Accept-Encoding': 'identity', // 禁用压缩
        'Connection': 'keep-alive'
      },
      timeout: 600000,
      maxRedirects: 5
    });

    const writer = fs.createWriteStream(filepath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        console.log(`下载完成: ${path.basename(filepath)}`);
        resolve(filepath);
      });
      writer.on('error', reject);
    });
  }

  /**
   * 下载视频和音频文件
   * @param {object} videoInfo - 视频信息，包含 title, videoUrl, audioUrl
   * @returns {Promise<object>} 返回视频文件路径和音频文件路径
   */
  async downloadVideo(videoInfo) {
    const { title, videoUrl, audioUrl } = videoInfo;

    // 生成临时文件名
    const cleanTitle = title.replace(/[\/\\?%*:|"<>]/g, '_');
    const videoFilename = `${cleanTitle}_video.m4s`;
    const audioFilename = `${cleanTitle}_audio.m4s`;

    const videoPath = path.join(this.outputDir, videoFilename);
    const audioPath = path.join(this.outputDir, audioFilename);

    // 下载视频和音频
    const downloadPromises = [];

    if (videoUrl) {
      downloadPromises.push(this.downloadFile(videoUrl, videoPath));
    }

    if (audioUrl) {
      downloadPromises.push(this.downloadFile(audioUrl, audioPath));
    }

    await Promise.all(downloadPromises);

    return {
      videoPath: videoUrl ? videoPath : null,
      audioPath: audioUrl ? audioPath : null,
      title: cleanTitle
    };
  }

  /**
   * 合并视频和音频文件
   * @param {string} videoPath - 视频文件路径
   * @param {string} audioPath - 音频文件路径
   * @param {string} outputPath - 输出文件路径
   * @returns {Promise<string>} 返回合并后的文件路径
   */
  async mergeVideoAudio(videoPath, audioPath, outputPath) {
    return new Promise((resolve, reject) => {
      console.log(`开始合并视频和音频...`);

      const command = ffmpeg()
        .input(videoPath)
        .input(audioPath)
        .outputOptions('-c:v', 'copy') // 直接复制视频流，不重新编码
        .outputOptions('-c:a', 'copy') // 直接复制音频流，不重新编码
        .outputOptions('-movflags', 'faststart') // 优化 MP4 文件
        .save(outputPath);

      command.on('end', () => {
        console.log(`合并完成: ${path.basename(outputPath)}`);

        // 删除临时文件
        if (fs.existsSync(videoPath)) {
          fs.unlinkSync(videoPath);
        }
        if (fs.existsSync(audioPath)) {
          fs.unlinkSync(audioPath);
        }

        resolve(outputPath);
      });

      command.on('error', (err) => {
        console.error(`合并失败: ${err.message}`);
        reject(err);
      });
    });
  }

  /**
   * 将视频或音频转换为 MP3 格式
   * @param {string} videoPath - 视频文件路径（可能是视频文件，也可能是音频文件）
   * @returns {Promise<string>} 返回 MP3 文件路径
   */
  async convertToMp3(videoPath) {
    return new Promise((resolve, reject) => {
      // 获取绝对路径
      const videoAbsolutePath = path.resolve(videoPath);

      // 清理文件名中的特殊字符，只保留中文、字母、数字和基本标点
      let baseName = path.basename(videoAbsolutePath, path.extname(videoAbsolutePath));
      // 替换所有标点符号（包括中文标点）为下划线
      baseName = baseName.replace(/[【】（）()《》<>"'|\\\/?*%:#@&，。！？、；：""''「」『』【】…—–·]/g, '_');
      baseName = baseName.replace(/\s+/g, '_'); // 空格替换为下划线
      baseName = baseName.replace(/_+/g, '_'); // 多个连续下划线替换为一个
      baseName = baseName.replace(/^_|_$/g, ''); // 去除首尾下划线

      const audioFilename = baseName + '.mp3';
      const audioPath = path.join(path.dirname(videoAbsolutePath), audioFilename);

      console.log(`源文件: ${videoAbsolutePath}`);
      console.log(`开始转换为 MP3: ${audioFilename}`);
      console.log(`输出路径: ${audioPath}`);

      ffmpeg(videoAbsolutePath)
        .toFormat('mp3')
        .audioCodec('libmp3lame')
        .audioBitrate(192) // 设置音频比特率为 192kbps
        .on('end', () => {
          console.log(`转换完成: ${audioFilename}`);

          // 如果配置为删除原视频，则删除原视频文件
          if (this.deleteVideoAfterConvert && fs.existsSync(videoAbsolutePath)) {
            fs.unlinkSync(videoAbsolutePath);
            console.log(`已删除原文件: ${path.basename(videoAbsolutePath)}`);
          }

          resolve(audioPath);
        })
        .on('error', (err) => {
          console.error(`转换失败: ${err.message}`);
          reject(err);
        })
        .save(audioPath);
    });
  }

  async processUrl(url) {
    try {
      // 获取视频信息
      const videoInfo = await this.getVideoInfo(url);

      // 下载视频和音频
      const { videoPath, audioPath, title } = await this.downloadVideo(videoInfo);

      let mediaPath = null;

      // 如果有视频和音频，先合并
      if (videoPath && audioPath) {
        const mergedFilename = `${title}.mp4`;
        const mergedPath = path.join(this.outputDir, mergedFilename);
        await this.mergeVideoAudio(videoPath, audioPath, mergedPath);
        mediaPath = mergedPath;
      } else if (audioPath && !videoPath) {
        // 只有音频流
        mediaPath = audioPath;
      } else if (videoPath && !audioPath) {
        // 只有视频流（罕见情况）
        mediaPath = videoPath;
      } else {
        throw new Error('未获取到任何媒体文件');
      }

      // 如果启用转换，则转换为 MP3
      if (this.shouldConvertToMp3 && mediaPath) {
        await this.convertToMp3(mediaPath);
      }

      await this.driver.sleep(2000);
    } catch (error) {
      console.error(`处理失败: ${url}`, error.message);
    }
  }

  async run() {
    try {
      await this.init();
      
      const urls = fs.readFileSync(this.txtFilePath, 'utf-8')
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
      
      console.log(`共找到 ${urls.length} 个视频链接`);
      
      for (let i = 0; i < urls.length; i++) {
        console.log(`\n[${i + 1}/${urls.length}] 开始处理第 ${i + 1} 个视频`);
        await this.processUrl(urls[i]);
      }
      
      console.log('\n所有视频下载完成！');
    } catch (error) {
      console.error('发生错误:', error);
    } finally {
      if (this.driver) {
        console.log('正在关闭浏览器...');
        await this.driver.quit();
      }
    }
  }
}

const txtFilePath = process.argv[2];
const outputDir = process.argv[3];
const convertToMp3 = process.argv[4];
const deleteVideoAfterConvert = process.argv[5];

if (!txtFilePath) {
  console.log('使用方法: node index.js <txt文件路径> [输出目录] [是否转换为MP3 true/false] [转换后是否删除原视频 true/false]');
  console.log('示例: node index.js videos.txt ./downloads true true');
  console.log('参数说明:');
  console.log('  txt文件路径: 必填，包含B站视频链接的文本文件');
  console.log('  输出目录: 可选，默认为 ./downloads');
  console.log('  是否转换为MP3: 可选，默认为 true（转换为 MP3）');
  console.log('  转换后是否删除原视频: 可选，默认为 true（删除原视频）');
  process.exit(1);
}

const options = {
  convertToMp3: convertToMp3 === 'false' ? false : true,
  deleteVideoAfterConvert: deleteVideoAfterConvert === 'false' ? false : true
};

const downloader = new BilibiliDownloader(txtFilePath, outputDir, options);
downloader.run();