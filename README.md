# DBS 商业诊断工具箱

基于 dontbesilent 商业方法论的 AI 诊断聊天机器人。纯前端，零后端，直接在浏览器中运行。

## 功能

- **自动路由** — 根据用户问题自动匹配最合适的诊断工具
- **商业诊断** — 问诊模式消解问题，体检模式拆解商业模式
- **对标分析** — 五重过滤法找到值得模仿的对标
- **内容诊断** — 五维检测，诊断内容创作问题
- **开头优化** — 诊断短视频开头 + 生成 10-15 条优化方案
- **执行力诊断** — 阿德勒心理学框架，找到拖延的真正原因
- **概念拆解** — 维特根斯坦式拆解，把模糊概念打回原形

## 使用方式

1. 打开页面，点击右上角「设置 API」
2. 选择 API Provider（默认 MiniMax 海外版），填入 API Key
3. 选择顶部的技能标签，或使用「自动路由」
4. 开始对话

### 支持的 API

| Provider | Base URL | 推荐模型 |
|----------|----------|----------|
| MiniMax 海外版 | `https://api.minimax.io/v1` | MiniMax-M2.7 |
| MiniMax 国内版 | `https://api.minimaxi.com/v1` | MiniMax-M2.7 |
| OpenAI 兼容接口 | 自定义 | 自定义 |

任何兼容 OpenAI Chat Completions 格式的 API 都可以使用。

## 本地运行

```bash
# 直接打开
open index.html

# 或用 HTTP 服务器
npx serve -s . -l 3000
```

## 部署到 Zeabur

1. 将 `dbs-chatbot` 文件夹推送到 GitHub 仓库
2. 在 [Zeabur](https://zeabur.com) 创建项目，导入该仓库
3. Zeabur 会自动检测并部署，无需额外配置
4. 部署完成后获得公网访问地址

## 技术栈

- 纯 HTML + CSS + JavaScript，无框架依赖
- 流式响应（SSE）
- Markdown 渲染（表格、引用、代码块、列表）
- API Key 存储在浏览器 localStorage，不上传服务器
- 暗色主题，移动端适配

## 文件结构

```
dbs-chatbot/
├── index.html      # 页面结构
├── style.css       # 暗色主题样式
├── skills.js       # 7 个诊断技能的 system prompt
├── app.js          # 聊天逻辑、流式响应、API 调用
├── package.json    # Zeabur 部署配置
└── README.md
```

## License

MIT
