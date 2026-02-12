#!/bin/bash
# Audio Transcription Skill
# 使用 faster-whisper 转写音频文件为文本

if [ "$#" -eq 0 ]; then
    echo "Usage: audio-transcription <audio_file.wav>"
    echo ""
    echo "示例："
    echo "  audio-transcription spring.wav"
    echo ""
    echo "依赖："
    echo "  - Python 3"
    echo "  - faster-whisper: pip3 install faster-whisper"
    echo "  - ffmpeg (用于音频格式转换)"
    exit 1
fi

AUDIO_FILE="$1"

# 检查文件是否存在
if [ ! -f "$AUDIO_FILE" ]; then
    echo "错误：文件 '$AUDIO_FILE' 不存在"
    exit 1
fi

# 检查音频文件格式
AUDIO_FORMAT=$(ffprobe -v error -show_entries format=format_name -of default=noprint_wrappers=1:nokey=1 "$AUDIO_FILE" 2>/dev/null)

if [ -z "$AUDIO_FORMAT" ]; then
    echo "警告：无法确定音频文件格式，尝试继续转写..."
fi

# 使用 faster-whisper 转写音频
python3 << PYEOF
from faster_whisper import WhisperModel
import sys
import os

audio_file = "$AUDIO_FILE"

# 检查文件是否存在
if not os.path.exists(audio_file):
    print(f"错误：文件 '{audio_file}' 不存在")
    sys.exit(1)

# 初始化模型
model = WhisperModel("base", device="cpu", compute_type="int8")

# 转写音频
segments, info = model.transcribe(audio_file)

# 打印信息
print(f"文件: {audio_file}")
print(f"检测到的语言: {info.language} (置信度: {info.language_probability:.2f})")
print(f"音频时长: {info.duration:.2f}秒")
print("\n转录文本:")
print("-" * 60)

full_text = ""
for segment in segments:
    text = segment.text.strip()
    if text:
        print(text)
        full_text += text

print("-" * 60)

# 保存到文本文件
output_file = os.path.splitext(audio_file)[0] + ".txt"
with open(output_file, "w", encoding="utf-8") as f:
    f.write(full_text)

print(f"\n文本已保存到: {output_file}")
PYEOF
