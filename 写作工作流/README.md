# 写作工作流：AI 短剧 / 动漫短剧剧本自动化

这个仓库提供一个可执行的“从选题到剧本”的自动化工作流骨架：把每一步的中间产物落盘，便于回滚、复用与二次加工。

## 目录结构

- prompts/：提示词模板
- workflow/pipeline.toml：步骤编排
- scripts/run_pipeline.py：运行入口
- projects/：你的项目输入（brief、约束、风格参考）
- outputs/：每次运行的落盘结果

## 快速开始

1) 准备一个项目输入：

- 复制 `projects/demo` 为你的项目，比如 `projects/my_show`
- 编辑 `projects/my_show/project.toml`
- 写一段 `projects/my_show/brief.md`（一句话也行）

2) 配置模型（可选）

默认使用 OpenAI 兼容接口（`/v1/chat/completions`）。如果不配置，会以“干跑模式”生成每步提示词与占位输出，便于你先调流程。

环境变量示例：

- `WRITERFLOW_BASE_URL`：例如 `https://api.openai.com`
- `WRITERFLOW_API_KEY`：你的 key
- `WRITERFLOW_MODEL`：例如 `gpt-4.1-mini`

3) 运行：

```bash
python3 scripts/run_pipeline.py --project demo
```

查看输出目录：

```bash
ls outputs/demo
```

## 打开可视化窗口（推荐）

可视化工作台会在浏览器里提供：
- 网关与模型设置（对接 https://fucaixie.xyz）
- 提示词库（分类、随时改写）
- 剧本导入与训练集导出（JSONL）

启动本机服务：

```bash
python3 server.py
```

看到输出 `http://127.0.0.1:8080/` 后，用浏览器打开即可。

## 部署到线上（解决“无法部署”的常见原因）

如果你部署到线上后打不开，最常见原因是：服务只监听了 `127.0.0.1`，云平台无法把外网流量转进来。现在已修复为默认监听 `0.0.0.0`，并自动读取平台注入的 `PORT` 环境变量。

### 方式 A：Docker（推荐，最省心）

这个仓库已自带 [Dockerfile](file:///Users/wangjiagang/Desktop/%E5%86%99%E4%BD%9C%E5%B7%A5%E4%BD%9C%E6%B5%81/Dockerfile)。任何支持 Docker 的平台都可以直接部署。

本地验证（可选）：

```bash
docker build -t writerflow .
docker run -p 8080:8080 -e WRITERFLOW_BASE_URL=https://fucaixie.xyz -e WRITERFLOW_API_KEY=你的key -e WRITERFLOW_MODEL=gpt-4.1-mini writerflow
```

### 方式 B：Procfile 平台

仓库包含 [Procfile](file:///Users/wangjiagang/Desktop/%E5%86%99%E4%BD%9C%E5%B7%A5%E4%BD%9C%E6%B5%81/Procfile)，可用于支持 Procfile 的平台，启动命令为：

- `python server.py`

### 上线后怎么填 Key

可选两种方式：
- 在网页「网关/模型」里填（只保存在你浏览器本机）
- 在云平台环境变量里配置 `WRITERFLOW_BASE_URL / WRITERFLOW_API_KEY / WRITERFLOW_MODEL`（更适合多人用）

### 方式 C：Vercel（你截图里的平台）

你截图的 `404: NOT_FOUND` 一般是因为项目根路径没有可访问的首页。现在仓库已经加入：
- [vercel.json](file:///Users/wangjiagang/Desktop/%E5%86%99%E4%BD%9C%E5%B7%A5%E4%BD%9C%E6%B5%81/vercel.json)：把 `/` 重写到 `/web/index.html`，并把 `/styles.css`、`/app.js` 映射到 `/web/` 下的静态文件
- [/api](file:///Users/wangjiagang/Desktop/%E5%86%99%E4%BD%9C%E5%B7%A5%E4%BD%9C%E6%B5%81/api)：提供同域代理接口（避免跨域）

在 Vercel 里部署时：
- “框架预设/Framework Preset” 选 Other（或不选框架也行）
- “构建命令/Build Command” 留空
- “输出目录/Output Directory” 留空
- 环境变量建议配置：
  - `WRITERFLOW_BASE_URL=https://fucaixie.xyz`
  - `WRITERFLOW_API_KEY=你的key`
  - `WRITERFLOW_MODEL=gpt-4.1-mini`

管理员登录（多人协同编辑用）
- 在 Vercel 环境变量中新增：
  - `ADMIN_PASSWORD=你自己设一个密码`
  - `COOKIE_SECRET=随便一段很长的随机字符串（例如 32 位以上）`
- 部署后，网页右上角点「管理员登录」

## 工作流说明

默认步骤：

- concept：概念层（logline/卖点/冲突/主题）
- characters：角色表（角色卡、关系网、台词风格）
- beat_sheet：分集节拍（情绪曲线、钩子、反转）
- scene_list：分场表（地点/人物/目的/冲突/转折/场末钩子）
- script_draft：对白剧本初稿（可演性优先）
- storyboard_prompts（仅动漫）：分镜提示词（景别/镜头运动/构图/动作）

你可以直接编辑 `workflow/pipeline.toml` 来增删步骤、调整顺序、改输出格式。

## 输出格式

每一步会在同一次运行目录下生成两份文件：

- `*.md`：便于阅读与二次编辑
- `*.json`：包含元数据（模型、输入变量、原始文本）
