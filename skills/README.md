# Skills 目录

本目录包含各种可重用的技能脚本和说明文档。

## 可用技能

| 技能 | 描述 | 路径 |
|------|------|------|
| **algorithmic-art** | 算法艺术生成 | [algorithmic-art/](algorithmic-art/) |
| **audio-transcription** | 使用 faster-whisper 模型将音频文件转写为文本，支持多种语言识别 | [audio-transcription/](audio-transcription/) |
| **bilibili-downloader** | 使用 Chrome 浏览器下载 Bilibili 视频，支持自动转换为 MP3 | [bilibili-downloader/](bilibili-downloader/) |
| **brand-guidelines** | 品牌指南 | [brand-guidelines/](brand-guidelines/) |
| **canvas-design** | Canvas 设计 | [canvas-design/](canvas-design/) |
| **doc-coauthoring** | 文档协作 | [doc-coauthoring/](doc-coauthoring/) |
| **docx** | Word 文档处理 | [docx/](docx/) |
| **frontend-design** | 前端设计 | [frontend-design/](frontend-design/) |
| **internal-comms** | 内部沟通 | [internal-comms/](internal-comms/) |
| **mcp-builder** | MCP 服务器构建 | [mcp-builder/](mcp-builder/) |
| **pdf** | PDF 处理 | [pdf/](pdf/) |
| **pptx** | PowerPoint 演示文稿 | [pptx/](pptx/) |
| **skill-creator** | Skill 创建工具 | [skill-creator/](skill-creator/) |
| **slack-gif-creator** | Slack GIF 创建 | [slack-gif-creator/](slack-gif-creator/) |
| **theme-factory** | 主题工厂 | [theme-factory/](theme-factory/) |
| **web-artifacts-builder** | Web 工件构建 | [web-artifacts-builder/](web-artifacts-builder/) |
| **webapp-testing** | Web 应用测试 | [webapp-testing/](webapp-testing/) |
| **xlsx** | Excel 处理 | [xlsx/](xlsx/) |

## 使用技能

每个技能目录包含 `SKILL.md` 文件，详细描述了该技能的使用方法。

例如：
```bash
# 音频转写
./skills/audio-transcription/audio-transcription.sh <audio_file>
```

## 目录结构

```
skills/
├── <skill-name>/              # 技能目录
│   ├── SKILL.md              # 主说明文档
│   ├── *.md                  # 其他文档
│   └── *.sh                  # 可执行脚本（如果有）
└── README.md                 # 本文件
```

## 添加新技能

要添加新技能，请遵循以下结构：

```
skills/
└── <skill-name>/
    ├── SKILL.md              # 技能说明文档（必需）
    └── <script>.sh           # 技能脚本（可选）
```

### 技能脚本要求
- 具有可执行权限 (`chmod +x <script>.sh`)
- 包含使用说明和帮助信息
- 处理错误情况
- 提供清晰的输出

### SKILL.md 要求
- **Frontmatter**（YAML 头部）：
  ```yaml
  ---
  name: skill-name
  description: "技能描述..."
  license: Proprietary
  ---
  ```
- 技能简介
- 功能描述
- 依赖列表
- 使用方法
- 示例输出
- 故障排除

## LICENSE

所有技能均受 Proprietary 许可证保护。详见各技能目录中的 LICENSE.txt。
