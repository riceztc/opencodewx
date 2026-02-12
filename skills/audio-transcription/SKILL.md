# 音频转写技能 (Audio Transcription Skill)

## 简介
使用 faster-whisper 模型将音频文件转写为文本，支持多种语言识别。

## 功能
- 自动检测音频语言
- 支持多种音频格式 (WAV, MP3, FLAC 等)
- 提供带时间戳的转录结果
- 自动保存转录文本到文件

## 依赖
- Python 3.8+
- faster-whisper: `pip3 install faster-whisper`
- ffmpeg: `brew install ffmpeg` (macOS)

## 使用方法

### 方式一：使用脚本
```bash
./skills/audio-transcription.sh <audio_file>
```

示例：
```bash
./skills/audio-transcription.sh spring.wav
```

### 方式二：直接使用 Python
```python
from faster_whisper import WhisperModel

# 初始化模型
model = WhisperModel("base", device="cpu", compute_type="int8")

# 转写音频
segments, info = model.transcribe("spring.wav")

# 打印转录结果
for segment in segments:
    print(f"[{segment.start:.2f}s -> {segment.end:.2f}s] {segment.text}")
```

## 模型选项
- `tiny` - 最小模型，速度最快，准确率较低
- `base` - 基础模型，平衡速度和准确率
- `small` - 小型模型，准确率更高
- `medium` - 中型模型，准确率更高
- `large` - 大型模型，准确率最高

使用示例：
```python
model = WhisperModel("small", device="cpu", compute_type="int8")
```

## 输出格式
转录结果会保存到与音频文件同名的 `.txt` 文件中。

示例：
- 输入: `spring.wav`
- 输出: `spring.txt`

## 注意事项
1. 首次运行会自动下载模型文件（约 150MB）
2. 支持的语言包括中文、英文、日文、韩文等 99 种语言
3. 音频质量越好，转录准确率越高
4. 推荐使用 16kHz 采样率的单声道音频以获得最佳效果

## 示例输出
```
文件: spring.wav
检测到的语言: en (置信度: 0.83)
音频时长: 69.01秒

转录文本:
------------------------------------------------------------
The Spring Festival
The Spring Festival is the biggest holiday in China.
During the Spring Festival, we wear new clothes.
We make the house clean.
There are lots of beautiful lanterns and flags in the street everywhere.
The Spring Festival is a good time for family to get together for holiday meals.
After dinner, families watch TV together.
We eat different kinds of delicious food, such as cookies, cakes, sweets, fruits and so on.
When people meet with each other, we often give our best wishes.
Children can get lucky money in red envelops.
We can light fireworks.
People are very happy during the Spring Festival.
------------------------------------------------------------

文本已保存到: spring.txt
```

## 故障排除

### SSL 证书错误
如果遇到 SSL 证书错误，可以尝试：
```bash
export SSL_CERT_FILE=""
```

### 模型下载失败
模型会自动下载到 `~/.cache/huggingface/hub/` 目录。

### 内存不足
如果遇到内存不足错误，可以：
1. 使用更小的模型（如 `tiny` 或 `base`）
2. 使用 `compute_type="int8"` 来减少内存使用

## 性能优化
- 使用 `device="cuda"` 在 GPU 上运行（需要安装 CUDA）
- 使用 `compute_type="int8"` 或 `compute_type="int16"` 来平衡速度和准确率
- 使用更小的模型来提高速度

## 许可证
此技能使用 OpenAI 的 Whisper 模型，遵循 MIT 许可证。
