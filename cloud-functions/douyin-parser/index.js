const axios = require('axios');

// 抖音链接解析正则
const patterns = [
  /v\.douyin\.com\/([a-zA-Z0-9]+)/,
  /video\/(\d+)/,
  /share\/video\/(\d+)/,
  /webapp\/\w+\/\?.*video_id=(\d+)/
];

exports.main = async (event, context) => {
  const { link } = event;
  
  console.log('解析链接:', link);
  
  try {
    // 1. 提取视频ID
    let videoId = null;
    for (const pattern of patterns) {
      const match = link.match(pattern);
      if (match) {
        videoId = match[1];
        break;
      }
    }
    
    if (!videoId) {
      return {
        code: -1,
        message: '无法识别的链接格式'
      };
    }
    
    console.log('视频ID:', videoId);
    
    // 2. 解析短链接获取完整信息
    let finalUrl = link;
    if (link.includes('v.douyin.com')) {
      try {
        const shortRes = await axios.get(link, {
          maxRedirects: 5,
          timeout: 10000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
          }
        });
        finalUrl = shortRes.request.res.responseUrl || link;
        console.log('短链解析结果:', finalUrl);
      } catch (e) {
        console.log('短链解析失败，使用原链接:', e.message);
      }
    }
    
    // 3. 从URL中提取视频ID
    const longMatch = finalUrl.match(/video\/(\d+)/);
    if (longMatch) {
      videoId = longMatch[1];
    }
    
    // 4. 调用抖音API获取视频信息
    // 注意：这里使用公开API，实际可能需要根据抖音最新接口调整
    const apiUrl = `https://www.iesdouyin.com/web/api/v2/aweme/iteminfo/?item_ids=${videoId}`;
    
    const response = await axios.get(apiUrl, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.douyin.com/'
      }
    });
    
    const data = response.data;
    
    if (!data || !data.item_list || data.item_list.length === 0) {
      return {
        code: -1,
        message: '无法获取视频信息'
      };
    }
    
    const item = data.item_list[0];
    
    // 提取视频信息
    const videoInfo = {
      videoUrl: item.video.play_addr.url_list[0],
      cover: item.video.cover.url_list[0],
      title: item.desc || '抖音视频',
      author: item.author.nickname,
      duration: item.video.duration
    };
    
    // 替换水印地址为无水印地址
    videoInfo.videoUrl = videoInfo.videoUrl.replace('playwm', 'play');
    
    return {
      code: 0,
      data: videoInfo
    };
    
  } catch (error) {
    console.error('解析失败:', error);
    return {
      code: -1,
      message: '请检查链接是否有效',
      error: error.message
    };
  }
};
