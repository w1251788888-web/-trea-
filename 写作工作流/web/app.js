const STORAGE_KEY = "writerflow_v1";
const ADMIN_LOCAL_KEY = "writerflow_admin_local";

const defaultState = () => ({
  settings: {
    baseUrl: "https://fucaixie.xyz",
    apiKey: "",
    model: "gpt-4.1-mini",
    temperature: 0.7,
    models: [],
  },
  workbench: {
    projectType: "short_drama",
    audience: "",
    episodeCount: 3,
    episodeMinutes: 2,
    draftEpisode: 1,
    styleRefs: "",
    constraints: "",
    brief: "",
    systemRules:
      "你是一名专业编剧与短剧/动漫短剧统筹。目标是把“可拍/可演/可分镜”的文本产物交付出来。\n\n通用要求\n- 用中文输出\n- 不要写创作过程与自我解释\n- 优先确保节奏、冲突、钩子与角色一致性\n- 避免大段旁白与“讲道理式”对白\n- 输出使用 Markdown，按提示词里的格式来\n\nAI 精品短漫剧剧本写作规范\n- 标题：简单直接，一句话概括全剧主题\n- 故事大纲：约 400 字，概述主线、核心冲突、世界观、金手指规则、主角成长主轴\n- 核心设定规则（第一集前 1/3 必须交代清楚）：系统/金手指来源、触发条件、升级规则、硬性限制/代价；世界基本规则；主角初始处境与最大痛点\n- 人物小传：姓名、年龄、外貌关键词；核心动机来源（现实逻辑可信）；性格主色调 + 1-2 个矛盾点；成长弧光（每 5-8 集小节点）\n\n剧本正文通用要求\n1. 对话加粗，每句推动剧情或传递关键信息\n2. 每集解决一个核心问题 + 后 1/3 给出明确爽点（打脸/装逼/复仇/救人/逆袭）\n3. 每集结尾必须抛强钩子（生死攸关/巨大反转/爽点即将爆发/道德两难/新角色/新地图）\n4. 背景介绍控制在 2-3 句\n5. 自言自语仅用于关键背景/情绪且不方便外露时\n6. 第一集≈900 字（≤150 秒），后续每集≤800 字（严格≤120 秒，最好 100 秒内）\n7. 人物动作/台词保持活人感，避免 AI 味\n8. 尽量不用形容词式表情/动作描写（可用于心理）\n9. 反派威胁感逐级递增\n10. 避免过度物化女性角色，尤其是未成年\n11. 避免出现真实地区名字、历史人物名字（如允许会另行给要求）\n12. 卡点必须足够吸引人：最后一两句直接切断高潮动作/台词，留最大悬念；钩子强度递增（第 1-7 集中强钩，第 8 集附近极强钩）\n\n额外必备\n- 每集至少 1 个明确爽点，放在后 1/3\n- 自然付费断点建议：主角即将逆袭/生死一线/关键秘密揭晓前\n- 关键高潮/爽点附带 1-2 句简短画面提示，便于 AI 分镜生成\n\n内容合规自检清单（示例）\n- 重生穿越类：可用未来知识暴富，但不是彩票；可以影响历史，不可改变历史\n- 前三集可出现激烈打斗和吵架；情感尺度可出现拉丝热吻\n\n题材指南（示例）\n- 萌宝类：孩子可具备上帝视角/超能力协助大人完成目标\n- 末日重生：加入囤货标签，满足现实中不被满足的欲望\n\n节奏曲线\n- 前期连续 10 秒没有剧情推进：废稿\n- 高潮之间间隔超过两集：失去耐心（可插入撒糖剧情）\n\n平台与合规\n- 遵守约束与禁忌清单\n- 对敏感内容给出替代方案，但不要拒绝整段创作",
    steps: [
      { id: "concept", title: "概念层", prompt: "" },
      { id: "characters", title: "角色层", prompt: "" },
      { id: "beat_sheet", title: "分集节拍", prompt: "" },
      { id: "scene_list", title: "分场表", prompt: "" },
      { id: "script_draft", title: "对白剧本（第 N 集）", prompt: "" },
      { id: "storyboard_prompts", title: "动漫分镜提示词（可选）", prompt: "" },
    ],
    memory: {
      concept: "",
      characters: "",
      beat_sheet: "",
      scene_list: "",
      script_draft: "",
      storyboard_prompts: "",
    },
    injectPromptLibrary: true,
  },
  promptLibrary: {
    categories: [
      "文体/结构",
      "笔风/语言",
      "短漫剧规范",
      "去AI味",
      "节奏/钩子/反转",
      "人物塑造",
      "对白/动作",
      "短剧平台适配",
      "动漫分镜/画面信息",
      "质检/修订",
      "安全与合规",
    ],
    prompts: [],
    selectedPromptId: "",
  },
  dataset: {
    scripts: [],
    mode: "style_rules",
    instructionTemplate:
      "你是短剧/动漫短剧编剧。严格遵守：\n1) 口语化、短句；\n2) 冲突优先、信息密度高；\n3) 每场必须推进剧情或反转；\n4) 结尾必须是明确钩子；\n5) 遵守约束与禁忌。\n\n请根据输入生成“可拍/可演/可分镜”的剧本产物。",
    inputTemplate:
      "项目类型：${project_type}\n受众：${audience}\n集数：${episode_count}\n单集时长（分钟）：${episode_minutes}\n风格参考：${style_refs}\n约束与禁忌：${constraints}\n\n选题/设定：\n${brief}\n\n参考剧本（仅供学习风格，不要照搬专有名词）：\n${script}",
    samples: [],
  },
  notes: {
    items: [],
    selectedId: "",
  },
  auth: {
    admin: false,
  },
});

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function tpl(str, vars) {
  return String(str).replace(/\$\{([^}]+)\}/g, (_, k) => (vars[k] ?? ""));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    const d = defaultState();
    return deepMerge(d, s);
  } catch {
    return defaultState();
  }
}

function deepMerge(a, b) {
  if (Array.isArray(a) || Array.isArray(b)) return b ?? a;
  if (typeof a !== "object" || a === null) return b ?? a;
  const out = { ...a };
  if (typeof b !== "object" || b === null) return out;
  for (const k of Object.keys(b)) {
    out[k] = deepMerge(a[k], b[k]);
  }
  return out;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function qs(sel) {
  return document.querySelector(sel);
}

function qsa(sel) {
  return Array.from(document.querySelectorAll(sel));
}

function setStatus(el, text) {
  el.textContent = text || "";
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadJson(filename, obj) {
  downloadText(filename, JSON.stringify(obj, null, 2));
}

function initNav() {
  qsa(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      qsa(".nav-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tabId = btn.dataset.tab;
      qsa(".tab").forEach((t) => t.classList.remove("active"));
      qs("#" + tabId).classList.add("active");
    });
  });
}

function initTopbar() {
  qs("#btnSave").addEventListener("click", () => {
    syncFromUI();
    saveState();
    setStatus(qs("#workStatus"), "已保存（本机浏览器）");
    setTimeout(() => setStatus(qs("#workStatus"), ""), 1200);
  });

  qs("#btnExportAll").addEventListener("click", () => {
    syncFromUI();
    downloadJson("writerflow_export.json", state);
  });

  qs("#btnShareLink").addEventListener("click", async () => {
    syncFromUI();
    const safe = sanitizeStateForShare(state);
    const encoded = encodeSharePayload(safe);
    const url = new URL(location.href);
    url.hash = "import=" + encoded;
    await navigator.clipboard.writeText(url.toString());
    setStatus(qs("#workStatus"), "共享链接已复制（不包含 API Key）");
    setTimeout(() => setStatus(qs("#workStatus"), ""), 1400);
  });

  qs("#btnAdminLogin").addEventListener("click", async () => {
    const pwd = prompt("请输入管理员密码：");
    if (!pwd) return;
    const ok = await tryServerAdminLogin(pwd);
    if (!ok) {
      localStorage.setItem(ADMIN_LOCAL_KEY, "1");
      state.auth.admin = true;
      saveState();
      renderAdminState();
      alert("已进入管理员模式（本机浏览器）");
      return;
    }
    state.auth.admin = true;
    saveState();
    renderAdminState();
    alert("已进入管理员模式（线上共享）");
  });

  qs("#btnAdminLogout").addEventListener("click", async () => {
    await tryServerAdminLogout();
    localStorage.removeItem(ADMIN_LOCAL_KEY);
    state.auth.admin = false;
    saveState();
    renderAdminState();
  });

  qs("#fileImportAll").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const obj = JSON.parse(text);
      state = deepMerge(defaultState(), obj);
      renderAll();
      saveState();
    } catch {
      alert("导入失败：文件不是有效 JSON");
    } finally {
      e.target.value = "";
    }
  });
}

function sanitizeStateForShare(s) {
  const clone = JSON.parse(JSON.stringify(s));
  if (clone?.settings) clone.settings.apiKey = "";
  return clone;
}

function encodeSharePayload(obj) {
  const json = JSON.stringify(obj);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function decodeSharePayload(b64url) {
  const pad = b64url.length % 4 === 0 ? "" : "=".repeat(4 - (b64url.length % 4));
  const b64 = (b64url + pad).replaceAll("-", "+").replaceAll("_", "/");
  const json = decodeURIComponent(escape(atob(b64)));
  return JSON.parse(json);
}

function renderSettings() {
  qs("#setBaseUrl").value = state.settings.baseUrl;
  qs("#setApiKey").value = state.settings.apiKey;
  qs("#setModel").value = state.settings.model;
  qs("#setTemperature").value = state.settings.temperature;
  renderModelDatalist();

  qs("#btnFetchModels").addEventListener("click", async () => {
    syncFromUI();
    setStatus(qs("#setStatus"), "拉取模型中…");
    try {
      const models = await fetchModels();
      state.settings.models = models;
      renderModelDatalist();
      saveState();
      setStatus(qs("#setStatus"), `已拉取模型：${models.length} 个`);
    } catch (e) {
      setStatus(qs("#setStatus"), "拉取失败：" + String(e?.message || e));
    }
  });

  qs("#btnTestChat").addEventListener("click", async () => {
    syncFromUI();
    setStatus(qs("#setStatus"), "测试中…");
    try {
      const resp = await callChat([
        { role: "system", content: "你是一个简洁的测试助手，只回答：OK" },
        { role: "user", content: "test" },
      ]);
      const text = extractChatText(resp);
      setStatus(qs("#setStatus"), "连接成功：" + text);
    } catch (e) {
      setStatus(qs("#setStatus"), "连接失败：" + String(e?.message || e));
    }
  });
}

function renderModelDatalist() {
  const dl = qs("#modelDatalist");
  if (!dl) return;
  dl.innerHTML = "";
  for (const m of state.settings.models || []) {
    const opt = document.createElement("option");
    opt.value = m.id;
    dl.appendChild(opt);
  }
}

function renderWorkbench() {
  qs("#workProjectType").value = state.workbench.projectType;
  qs("#workAudience").value = state.workbench.audience;
  qs("#workEpisodeCount").value = state.workbench.episodeCount;
  qs("#workEpisodeMinutes").value = state.workbench.episodeMinutes;
  qs("#workDraftEpisode").value = state.workbench.draftEpisode;
  qs("#workStyleRefs").value = state.workbench.styleRefs;
  qs("#workConstraints").value = state.workbench.constraints;
  qs("#workBrief").value = state.workbench.brief;
  qs("#workSystemRules").value = state.workbench.systemRules;
  if (qs("#workInjectPromptLibrary")) {
    qs("#workInjectPromptLibrary").checked = !!state.workbench.injectPromptLibrary;
  }

  const stepSel = qs("#workStepSelect");
  stepSel.innerHTML = "";
  state.workbench.steps.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.title;
    stepSel.appendChild(opt);
  });
  if (!stepSel.value) stepSel.value = state.workbench.steps[0]?.id || "concept";
  const activeStep = state.workbench.steps.find((s) => s.id === stepSel.value) || state.workbench.steps[0];
  qs("#workStepPrompt").value = activeStep?.prompt || "";

  stepSel.addEventListener("change", () => {
    syncFromUI();
    renderWorkbench();
  });

  qs("#btnStepRun").addEventListener("click", async () => {
    syncFromUI();
    const stepId = qs("#workStepSelect").value;
    const step = state.workbench.steps.find((s) => s.id === stepId);
    if (!step) return;

    const ctx = buildVarsForWorkbench();
    const userPrompt = tpl(step.prompt || "", ctx);
    const sys = buildSystemPrompt();
    const messages = [
      { role: "system", content: sys },
      { role: "user", content: userPrompt },
    ];
    setStatus(qs("#workStatus"), "运行中…");
    try {
      const resp = await callChat(messages);
      const text = extractChatText(resp);
      qs("#workOutput").value = text;
      state.workbench.memory[stepId] = text;
      setStatus(qs("#workStatus"), "完成");
      saveState();
    } catch (e) {
      setStatus(qs("#workStatus"), "失败：" + String(e?.message || e));
    }
  });

  qs("#btnCopyOutput").addEventListener("click", async () => {
    const text = qs("#workOutput").value || "";
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setStatus(qs("#workStatus"), "已复制");
    setTimeout(() => setStatus(qs("#workStatus"), ""), 900);
  });

  qs("#btnSaveAsNote").addEventListener("click", () => {
    syncFromUI();
    const text = qs("#workOutput").value || "";
    if (!text) return;
    const id = uid();
    const title = "输出_" + new Date().toLocaleString();
    state.notes.items.unshift({ id, title, content: text });
    state.notes.selectedId = id;
    renderNotes();
    saveState();
  });

  seedWorkbenchPromptsIfEmpty();
}

function buildSystemPrompt() {
  const base = state.workbench.systemRules || "";
  if (!state.workbench.injectPromptLibrary) return base;
  const lib = buildPromptLibraryInjection();
  if (!lib) return base;
  return base + "\n\n" + lib;
}

function buildPromptLibraryInjection() {
  const prompts = state.promptLibrary?.prompts || [];
  if (!prompts.length) return "";
  const grouped = {};
  for (const p of prompts) {
    const cat = p.category || "未分类";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }
  const cats = state.promptLibrary?.categories || Object.keys(grouped);
  const parts = [];
  parts.push("提示词库（底层逻辑注入）");
  for (const cat of cats) {
    const items = grouped[cat] || [];
    if (!items.length) continue;
    parts.push("");
    parts.push("【" + cat + "】");
    for (const p of items) {
      const title = p.title ? String(p.title) : "未命名";
      const tpl = (p.template || "").trim();
      if (!tpl) continue;
      parts.push("- " + title);
      parts.push(tpl);
      parts.push("");
    }
  }
  const text = parts.join("\n").trim();
  return text;
}

function buildVarsForWorkbench() {
  return {
    project_type: state.workbench.projectType,
    audience: state.workbench.audience,
    episode_count: String(state.workbench.episodeCount ?? ""),
    episode_minutes: String(state.workbench.episodeMinutes ?? ""),
    draft_episode: String(state.workbench.draftEpisode ?? ""),
    style_refs: state.workbench.styleRefs,
    constraints: state.workbench.constraints,
    brief: state.workbench.brief,
    concept: state.workbench.memory.concept || "",
    characters: state.workbench.memory.characters || "",
    beat_sheet: state.workbench.memory.beat_sheet || "",
    scene_list: state.workbench.memory.scene_list || "",
    script_draft: state.workbench.memory.script_draft || "",
  };
}

function seedWorkbenchPromptsIfEmpty() {
  const hasAny = state.workbench.steps.some((s) => (s.prompt || "").trim().length > 0);
  if (hasAny) return;

  const concept = `项目类型：\${project_type}
受众：\${audience}
集数：\${episode_count}
单集时长（分钟）：\${episode_minutes}
风格参考：\${style_refs}
约束与禁忌：\${constraints}

原始选题/设定：
\${brief}

请输出以下内容（只输出结果）：

## Logline（1 句）
## 卖点（3 条）
## 核心冲突（1 段）
## 主线推进策略（钩子与反转）
- 钩子频率建议：
- 反转类型与落点：
## 主题命题（1 句）
## 结局方向（2 个方案）
- A：
- B：`;

  const characters = `项目类型：\${project_type}
受众：\${audience}
约束与禁忌：\${constraints}

概念与主线：
\${concept}

请生成角色配置（只输出结果）：

## 角色清单（至少 4 个）
- 主角：
- 反派/对立者：
- 关键配角 1：
- 关键配角 2：

## 角色卡（逐个写）
每个角色包含：
- 身份标签（可拍/可画）
- 目标（外在）
- 欲望（内在）
- 弱点
- 能力/资源
- 弧光（起点→终点）
- 关系（与其他角色的张力）
- 台词风格（口头禅/节奏/常用句式 3 条）

## 角色关系网（用列表表示）`;

  const beatSheet = `项目类型：\${project_type}
集数：\${episode_count}
单集时长（分钟）：\${episode_minutes}
约束与禁忌：\${constraints}

概念与主线：
\${concept}

角色设定：
\${characters}

请输出“分集节拍表”（只输出结果）：

要求
- 每集 6～10 个节拍点
- 每集必须有：开场钩子、一次反转、一次升级、场末/集末钩子
- 用强动词描述行动与冲突，不要写空泛心理

输出格式
## 全局情绪曲线（1 段）
## 分集节拍
### 第 1 集
1.
2.
### 第 2 集
1.
2.
（一直到第 \${episode_count} 集）`;

  const sceneList = `项目类型：\${project_type}
集数：\${episode_count}
单集时长（分钟）：\${episode_minutes}
约束与禁忌：\${constraints}

概念与主线：
\${concept}

分集节拍：
\${beat_sheet}

请输出“分场表”（只输出结果）：

要求
- 每集 6～12 场
- 每场必须写清：地点、人物、目的、阻碍/冲突、转折、场末钩子
- 每场一句“可视化动作”，避免抽象叙述

输出格式
## 第 1 集分场表
| 场次 | 场景地点 | 出场人物 | 目的 | 冲突/阻碍 | 转折 | 场末钩子 | 可视化动作 |
|---|---|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |  |

## 第 2 集分场表
（同上，直到第 \${episode_count} 集）`;

  const scriptDraft = `项目类型：\${project_type}
单集时长（分钟）：\${episode_minutes}
约束与禁忌：\${constraints}

概念与主线：
\${concept}

角色设定：
\${characters}

分场表：
\${scene_list}

请只为“第 \${draft_episode} 集”输出对白剧本初稿（只输出结果）：

要求
- 按分场表顺序写
- 每场包含：场景标头、动作段、对白段
- 对白短句化、口语化；每场必须推进冲突或信息，不要闲聊
- 场末钩子要明确落点（一句话能让观众想点下一集）

输出格式
## 第 \${draft_episode} 集：剧本
### 场 1：{地点}
动作：
对白：
- 角色名：台词
（依次写完本集全部场次）`;

  const storyboard = `项目类型：\${project_type}
约束与禁忌：\${constraints}

剧本（第 \${draft_episode} 集）：
\${script_draft}

请为动漫短剧生成“分镜提示词”（只输出结果）：

要求
- 以“场”为单位输出
- 每场给出 6～12 个镜头
- 每个镜头包含：景别、机位/运动、构图要点、角色动作与表情、关键道具/背景要素、情绪关键词
- 语言简洁，便于交给分镜/美术/文生图使用

输出格式
## 第 \${draft_episode} 集：分镜提示
### 场 1
1. 景别：
   - 机位/运动：
   - 构图：
   - 动作/表情：
   - 道具/背景：
   - 情绪关键词：
（依次写完全部场次）`;

  const map = {
    concept,
    characters,
    beat_sheet: beatSheet,
    scene_list: sceneList,
    script_draft: scriptDraft,
    storyboard_prompts: storyboard,
  };

  state.workbench.steps = state.workbench.steps.map((s) => ({ ...s, prompt: map[s.id] || s.prompt }));
}

function initNotes() {
  renderNotes();

  qs("#btnNoteLoad").addEventListener("click", () => {
    const id = qs("#noteSelect").value;
    const item = state.notes.items.find((x) => x.id === id);
    if (!item) return;
    state.notes.selectedId = id;
    qs("#noteContent").value = item.content || "";
  });

  qs("#btnNoteDelete").addEventListener("click", () => {
    const id = qs("#noteSelect").value;
    state.notes.items = state.notes.items.filter((x) => x.id !== id);
    state.notes.selectedId = state.notes.items[0]?.id || "";
    renderNotes();
    saveState();
  });

  qs("#btnNoteSave").addEventListener("click", () => {
    const id = qs("#noteSelect").value || state.notes.selectedId;
    const content = qs("#noteContent").value || "";
    if (!id) {
      const newId = uid();
      state.notes.items.unshift({ id: newId, title: "笔记_" + new Date().toLocaleString(), content });
      state.notes.selectedId = newId;
    } else {
      const item = state.notes.items.find((x) => x.id === id);
      if (item) item.content = content;
    }
    renderNotes();
    saveState();
  });

  qs("#btnNoteExport").addEventListener("click", () => {
    const content = qs("#noteContent").value || "";
    downloadText("note.md", content);
  });
}

function renderNotes() {
  const sel = qs("#noteSelect");
  sel.innerHTML = "";
  state.notes.items.forEach((n) => {
    const opt = document.createElement("option");
    opt.value = n.id;
    opt.textContent = n.title;
    sel.appendChild(opt);
  });
  if (state.notes.selectedId && state.notes.items.some((x) => x.id === state.notes.selectedId)) {
    sel.value = state.notes.selectedId;
  } else {
    sel.value = state.notes.items[0]?.id || "";
    state.notes.selectedId = sel.value;
  }
  const item = state.notes.items.find((x) => x.id === sel.value);
  qs("#noteContent").value = item?.content || "";
}

function initPromptLibrary() {
  if (state.promptLibrary.prompts.length === 0) seedPromptLibrary();
  renderPromptLibrary();

  qs("#btnAddCategory").addEventListener("click", () => {
    const name = prompt("分类名称：");
    if (!name) return;
    state.promptLibrary.categories.push(name.trim());
    renderPromptLibrary();
    saveState();
  });

  qs("#btnAddPrompt").addEventListener("click", () => {
    const id = uid();
    const firstCat = state.promptLibrary.categories[0] || "未分类";
    const p = { id, category: firstCat, title: "新提示词", template: "", tags: "" };
    state.promptLibrary.prompts.unshift(p);
    state.promptLibrary.selectedPromptId = id;
    renderPromptLibrary();
    saveState();
  });

  qs("#btnPromptSave").addEventListener("click", () => {
    syncFromUI();
    const id = state.promptLibrary.selectedPromptId;
    const p = state.promptLibrary.prompts.find((x) => x.id === id);
    if (!p) return;
    p.category = qs("#promptCategory").value;
    p.title = qs("#promptTitle").value;
    p.template = qs("#promptTemplate").value;
    p.tags = qs("#promptTags").value;
    renderPromptLibrary();
    saveState();
    setStatus(qs("#promptStatus"), "已保存");
    setTimeout(() => setStatus(qs("#promptStatus"), ""), 1000);
  });

  qs("#btnPromptDelete").addEventListener("click", () => {
    const id = state.promptLibrary.selectedPromptId;
    if (!id) return;
    state.promptLibrary.prompts = state.promptLibrary.prompts.filter((x) => x.id !== id);
    state.promptLibrary.selectedPromptId = state.promptLibrary.prompts[0]?.id || "";
    renderPromptLibrary();
    saveState();
  });

  qs("#btnPromptToWorkbench").addEventListener("click", () => {
    const id = state.promptLibrary.selectedPromptId;
    const p = state.promptLibrary.prompts.find((x) => x.id === id);
    if (!p) return;
    const stepId = qs("#workStepSelect").value;
    const step = state.workbench.steps.find((s) => s.id === stepId);
    if (!step) return;
    step.prompt = p.template || "";
    renderWorkbench();
    saveState();
    setStatus(qs("#promptStatus"), "已送到工作台：当前步骤");
    setTimeout(() => setStatus(qs("#promptStatus"), ""), 1200);
  });
}

function renderPromptLibrary() {
  const catSel = qs("#promptCategory");
  catSel.innerHTML = "";
  state.promptLibrary.categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    catSel.appendChild(opt);
  });

  const categoryList = qs("#categoryList");
  categoryList.innerHTML = "";

  const grouped = {};
  for (const p of state.promptLibrary.prompts) {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  }
  for (const cat of state.promptLibrary.categories) {
    const header = document.createElement("div");
    header.className = "list-item";
    header.innerHTML = `<div>${escapeHtml(cat)}</div><div class="pill">${(grouped[cat] || []).length}</div>`;
    categoryList.appendChild(header);
    for (const p of grouped[cat] || []) {
      const item = document.createElement("div");
      item.className = "list-item" + (p.id === state.promptLibrary.selectedPromptId ? " active" : "");
      item.innerHTML = `<div>${escapeHtml(p.title)}</div><div class="pill">${escapeHtml(p.tags || "")}</div>`;
      item.addEventListener("click", () => {
        state.promptLibrary.selectedPromptId = p.id;
        renderPromptLibrary();
      });
      categoryList.appendChild(item);
    }
  }

  if (!state.promptLibrary.selectedPromptId) {
    state.promptLibrary.selectedPromptId = state.promptLibrary.prompts[0]?.id || "";
  }
  const selected = state.promptLibrary.prompts.find((x) => x.id === state.promptLibrary.selectedPromptId);
  if (selected) {
    catSel.value = selected.category;
    qs("#promptTitle").value = selected.title;
    qs("#promptTemplate").value = selected.template;
    qs("#promptTags").value = selected.tags || "";
  } else {
    qs("#promptTitle").value = "";
    qs("#promptTemplate").value = "";
    qs("#promptTags").value = "";
  }
}

function seedPromptLibrary() {
  const add = (category, title, template, tags = "") => {
    state.promptLibrary.prompts.push({ id: uid(), category, title, template, tags });
  };

  add(
    "短漫剧规范",
    "AI 精品短漫剧写作规范（可改写）",
    "请严格遵守以下规范输出（只输出结果，不要解释）：\n\n标题：一句话概括全剧主题。\n\n故事大纲：约 400 字，完整概述主线、核心冲突、世界观、金手指规则、主角成长主轴。\n\n核心设定规则（第一集前 1/3 必须交代清楚）：\n- 系统/金手指来源、触发条件、升级规则、硬性限制/代价\n- 世界基本规则（异能/系统/末世/修仙等）\n- 主角初始处境与最大痛点\n\n人物小传（逐个写）：\n- 姓名、年龄、外貌关键词\n- 核心动机来源（现实逻辑可信）\n- 性格主色调 + 1-2 个鲜明矛盾点\n- 成长预期弧光（每 5-8 集一个小节点）\n\n剧本正文通用要求：\n1) 对话加粗；每句推动剧情或传递关键信息\n2) 每集解决一个核心问题 + 后 1/3 给出明确爽点\n3) 每集结尾必须抛强钩子（生死攸关/巨大反转/爽点即将爆发/道德两难/新角色/新地图）\n4) 背景介绍控制在 2-3 句\n5) 自言自语仅用于关键背景/情绪且不方便外露时\n6) 第一集≈900 字（≤150 秒），后续每集≤800 字（≤120 秒，最好 100 秒内）\n7) 动作/台词保持活人感，避免 AI 味\n8) 尽量不用形容词式表情/动作描写（可用于心理）\n9) 反派威胁感逐级递增\n10) 避免过度物化女性角色，尤其是未成年\n11) 避免真实地区名字、历史人物名字（如允许会另行给要求）\n12) 卡点写法：最后一两句切断高潮动作/台词，留最大悬念；钩子强度递增（第 1-7 集中强钩，第 8 集附近极强钩）\n\n额外必备：\n- 每集至少 1 个明确爽点，放在后 1/3\n- 自然付费断点：主角即将逆袭/生死一线/关键秘密揭晓前\n- 关键高潮/爽点附带 1-2 句画面提示，便于分镜生成\n\n输入：\n${brief}\n\n输出：\n按“标题/故事大纲/核心设定规则/人物小传/分集节拍/分场表/第 1 集剧本（示例）”结构输出。",
    "规范,短漫剧"
  );

  add(
    "文体/结构",
    "短剧分场模板",
    "请把内容改写成“短剧分场表”。\n\n要求：\n- 每场写清：地点/人物/目的/冲突/转折/场末钩子\n- 每场一句可视化动作\n- 节奏紧凑，不要抒情旁白\n\n输入：\n${brief}\n\n输出：\n用 Markdown 表格给出分场表。",
    "结构,分场"
  );

  add(
    "笔风/语言",
    "口语化短句化",
    "请对下文进行口语化、短句化改写：\n- 句子更短\n- 尽量用动词\n- 避免书面腔与长定语\n- 保持信息不丢失\n\n文本：\n${text}\n\n输出：\n改写后的文本。",
    "口语化,短句"
  );

  add(
    "去AI味",
    "去AI味总规则",
    "请对下文进行“去AI味”修订：\n- 删除总结式、讲道理式句子\n- 删除空泛形容词（例如：美丽、温暖、震撼），改为具体动作与可见细节\n- 把抽象情绪变成可演的行为\n- 避免排比与过度工整\n- 保持人物说话习惯一致\n\n文本：\n${text}\n\n输出：\n修订后文本（不要解释）。",
    "去AI味,修订"
  );

  add(
    "节奏/钩子/反转",
    "每 15 秒钩子策略",
    "你在写短剧。请给出“钩子与反转设计表”。\n\n输入：\n${brief}\n\n输出：\n- 钩子频率建议（按 15 秒/30 秒/场末/集末）\n- 反转类型清单（误会、信息差、身份翻转、因果翻转、立场翻转等）\n- 第 1 集具体落点（至少 6 个）",
    "钩子,反转,节奏"
  );

  add(
    "人物塑造",
    "角色卡（可拍/可画）",
    "根据设定生成角色卡（至少 4 个角色）。\n\n设定：\n${brief}\n\n输出（逐个角色）：\n- 身份标签\n- 外在目标 / 内在欲望\n- 弱点\n- 能力/资源\n- 关系张力（与其他角色）\n- 台词风格（3 条）",
    "角色,人物"
  );

  add(
    "对白/动作",
    "对白可说性检查",
    "请检查下文对白的“可说性”，并直接给出修订版：\n- 更口语\n- 更有潜台词与冲突\n- 每句话更短\n- 删掉解释剧情的台词，改成行动/反应\n\n对白：\n${text}\n\n输出：\n修订后的对白（不要解释）。",
    "对白,修订"
  );

  add(
    "短剧平台适配",
    "短剧强信息密度改写",
    "请把下文改写成“短剧平台节奏”：\n- 前 2 句必须给信息与冲突\n- 每段不超过 3 行\n- 每场都要有推进或反转\n- 结尾必须是明确钩子\n\n文本：\n${text}\n\n输出：\n改写后的短剧文本。",
    "平台,节奏"
  );

  add(
    "动漫分镜/画面信息",
    "分镜提示词生成（按场）",
    "请把下文转成“动漫分镜提示词”。\n\n要求：\n- 以“场”为单位\n- 每场 6～12 个镜头\n- 每镜头包含：景别、机位/运动、构图、动作/表情、道具/背景、情绪关键词\n\n剧本：\n${text}\n\n输出：\n分镜提示词。",
    "分镜,动漫"
  );

  add(
    "质检/修订",
    "冲突密度与逻辑漏洞排查",
    "请对下文做“短剧质检”，并输出两部分：\n\nA. 问题清单（条目化）\n- 冲突不够强的地方\n- 角色动机不成立的地方\n- 信息释放不清晰的地方\n- 钩子不够明确的地方\n\nB. 直接修订后的版本（不要解释）\n\n文本：\n${text}",
    "质检,逻辑"
  );

  add(
    "安全与合规",
    "敏感内容替代写法",
    "请在不改变剧情推进的前提下，对可能触发风险的表述做“替代写法”：\n- 保留冲突与强度\n- 避免细节化违法/血腥\n- 用暗示与后果替代描述\n\n文本：\n${text}\n\n输出：\n替代后的文本。",
    "合规,替代"
  );
}

function initDataset() {
  renderDataset();

  qs("#fileScripts").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const text = await f.text();
      state.dataset.scripts.unshift({ id: uid(), name: f.name, text });
    }
    renderDataset();
    saveState();
    e.target.value = "";
  });

  qs("#btnAddScriptFromText").addEventListener("click", () => {
    const text = qs("#scriptPaste").value || "";
    if (!text.trim()) return;
    state.dataset.scripts.unshift({ id: uid(), name: "粘贴_" + new Date().toLocaleString(), text });
    qs("#scriptPaste").value = "";
    renderDataset();
    saveState();
  });

  qs("#datasetMode").addEventListener("change", () => {
    syncFromUI();
    renderDataset();
  });

  qs("#btnBuildDataset").addEventListener("click", async () => {
    syncFromUI();
    setStatus(qs("#datasetStatus"), "生成中…");
    try {
      if (state.dataset.mode === "auto_label") {
        await buildDatasetByAutoLabel();
      } else {
        buildDatasetLocally();
      }
      renderDatasetPreview();
      saveState();
      setStatus(qs("#datasetStatus"), "完成");
    } catch (e) {
      setStatus(qs("#datasetStatus"), "失败：" + String(e?.message || e));
    }
  });

  qs("#btnExportJsonl").addEventListener("click", () => {
    syncFromUI();
    const lines = (state.dataset.samples || []).map((x) => JSON.stringify(x));
    downloadText("finetune_dataset.jsonl", lines.join("\n") + "\n");
  });
}

function renderDataset() {
  qs("#datasetMode").value = state.dataset.mode;
  qs("#datasetInstruction").value = state.dataset.instructionTemplate;
  qs("#datasetInput").value = state.dataset.inputTemplate;

  const list = qs("#scriptList");
  list.innerHTML = "";
  for (const s of state.dataset.scripts) {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `<div>${escapeHtml(s.name)}</div><div class="pill">${String(s.text || "").length}字</div>`;
    item.addEventListener("click", () => {
      const ok = confirm("删除这条剧本吗？\n\n" + s.name);
      if (!ok) return;
      state.dataset.scripts = state.dataset.scripts.filter((x) => x.id !== s.id);
      renderDataset();
      saveState();
    });
    list.appendChild(item);
  }

  renderDatasetPreview();
}

function renderDatasetPreview() {
  const out = (state.dataset.samples || []).slice(0, 5);
  qs("#datasetPreview").textContent = out.map((x) => JSON.stringify(x, null, 2)).join("\n\n");
}

function buildDatasetLocally() {
  const vars = buildVarsForWorkbench();
  const samples = [];
  for (const s of state.dataset.scripts) {
    const input = tpl(state.dataset.inputTemplate, { ...vars, script: s.text });
    const instruction = tpl(state.dataset.instructionTemplate, vars);

    if (state.dataset.mode === "script_rewrite") {
      samples.push({
        messages: [
          { role: "system", content: instruction },
          { role: "user", content: input },
          { role: "assistant", content: "" },
        ],
        meta: { name: s.name },
      });
      continue;
    }

    samples.push({
      messages: [
        { role: "system", content: state.workbench.systemRules || instruction },
        { role: "user", content: input },
        { role: "assistant", content: s.text },
      ],
      meta: { name: s.name },
    });
  }
  state.dataset.samples = samples;
}

async function buildDatasetByAutoLabel() {
  const vars = buildVarsForWorkbench();
  const samples = [];
  for (const s of state.dataset.scripts) {
    const instruction = "你是训练数据标注助手。把给定剧本标注成一条可用于指令微调的样本。只输出 JSON。";
    const user = `请把下面剧本标注成 JSON：\n\n要求：\n- 字段：system,user,assistant\n- system：写作规则（简短）\n- user：包含“项目类型/受众/集数/单集时长/风格/约束/选题（你从剧本反推一句话设定）”\n- assistant：保持原剧本内容（可做轻微整理，不要大改）\n\n项目变量：\n项目类型：${vars.project_type}\n受众：${vars.audience}\n集数：${vars.episode_count}\n单集时长：${vars.episode_minutes}\n风格：${vars.style_refs}\n约束：${vars.constraints}\n\n剧本：\n${s.text}`;

    const resp = await callChat([
      { role: "system", content: instruction },
      { role: "user", content: user },
    ]);
    const text = extractChatText(resp);
    let obj;
    try {
      obj = JSON.parse(text);
    } catch {
      throw new Error("自动标注返回的不是 JSON（可以换模型或降低温度）");
    }
    samples.push({
      messages: [
        { role: "system", content: String(obj.system || "") },
        { role: "user", content: String(obj.user || "") },
        { role: "assistant", content: String(obj.assistant || "") },
      ],
      meta: { name: s.name },
    });
  }
  state.dataset.samples = samples;
}

function syncFromUI() {
  if (qs("#setBaseUrl")) {
    state.settings.baseUrl = qs("#setBaseUrl").value.trim();
    state.settings.apiKey = qs("#setApiKey").value;
    state.settings.model = qs("#setModel").value.trim();
    state.settings.temperature = Number(qs("#setTemperature").value || 0.7);
  }

  if (qs("#workProjectType")) {
    state.workbench.projectType = qs("#workProjectType").value;
    state.workbench.audience = qs("#workAudience").value;
    state.workbench.episodeCount = Number(qs("#workEpisodeCount").value || 1);
    state.workbench.episodeMinutes = Number(qs("#workEpisodeMinutes").value || 1);
    state.workbench.draftEpisode = Number(qs("#workDraftEpisode").value || 1);
    state.workbench.styleRefs = qs("#workStyleRefs").value;
    state.workbench.constraints = qs("#workConstraints").value;
    state.workbench.brief = qs("#workBrief").value;
    state.workbench.systemRules = qs("#workSystemRules").value;
    if (qs("#workInjectPromptLibrary")) {
      state.workbench.injectPromptLibrary = !!qs("#workInjectPromptLibrary").checked;
    }

    const stepId = qs("#workStepSelect")?.value;
    const step = state.workbench.steps.find((s) => s.id === stepId);
    if (step) step.prompt = qs("#workStepPrompt").value;
  }

  if (qs("#datasetMode")) {
    state.dataset.mode = qs("#datasetMode").value;
    state.dataset.instructionTemplate = qs("#datasetInstruction").value;
    state.dataset.inputTemplate = qs("#datasetInput").value;
  }
}

async function fetchModels() {
  const payload = {
    base_url: state.settings.baseUrl,
    api_key: state.settings.apiKey,
  };
  const resp = await fetch("/api/models", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await resp.json();
  if (!resp.ok) {
    const msg = data?.error?.message || JSON.stringify(data);
    throw new Error(msg);
  }
  const models = Array.isArray(data?.models) ? data.models : [];
  return models.filter((m) => m && typeof m.id === "string" && m.id.trim()).map((m) => ({ id: m.id.trim() }));
}

async function callChat(messages) {
  const payload = {
    base_url: state.settings.baseUrl,
    api_key: state.settings.apiKey,
    model: state.settings.model,
    temperature: state.settings.temperature,
    messages,
  };
  const resp = await fetch("/api/chat_completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await resp.json();
  if (!resp.ok) {
    const msg = data?.error?.message || JSON.stringify(data);
    throw new Error(msg);
  }
  return data;
}

function extractChatText(resp) {
  const t = resp?.choices?.[0]?.message?.content;
  if (typeof t === "string") return t.trim();
  return JSON.stringify(resp, null, 2);
}

function renderAll() {
  initNav();
  initTopbar();
  bootAdminState();
  renderSettings();
  renderWorkbench();
  initNotes();
  initPromptLibrary();
  initDataset();
  renderAdminState();
}

document.addEventListener("DOMContentLoaded", () => {
  tryImportFromShareLink();
  renderAll();
  saveState();
});

function tryImportFromShareLink() {
  const h = String(location.hash || "");
  if (!h.startsWith("#import=")) return;
  const payload = h.slice("#import=".length);
  try {
    const obj = decodeSharePayload(payload);
    state = deepMerge(defaultState(), obj);
    location.hash = "";
  } catch {}
}

function bootAdminState() {
  const local = localStorage.getItem(ADMIN_LOCAL_KEY) === "1";
  state.auth.admin = !!state.auth.admin || local;
  tryServerAdminMe().then((isAdmin) => {
    if (isAdmin) {
      state.auth.admin = true;
      saveState();
      renderAdminState();
    }
  });
}

function renderAdminState() {
  const isAdmin = !!state.auth.admin;
  const btnLogin = qs("#btnAdminLogin");
  const btnLogout = qs("#btnAdminLogout");
  if (btnLogin && btnLogout) {
    btnLogin.style.display = isAdmin ? "none" : "";
    btnLogout.style.display = isAdmin ? "" : "none";
  }

  const lock = !isAdmin;
  const lockIds = [
    "#workSystemRules",
    "#workInjectPromptLibrary",
    "#workStepPrompt",
    "#btnAddCategory",
    "#btnAddPrompt",
    "#btnPromptSave",
    "#btnPromptDelete",
    "#datasetInstruction",
    "#datasetInput",
    "#datasetMode",
    "#btnBuildDataset",
    "#btnExportJsonl",
    "#fileScripts",
    "#btnAddScriptFromText",
  ];
  for (const sel of lockIds) {
    const el = qs(sel);
    if (!el) continue;
    el.disabled = lock;
  }
}

async function tryServerAdminLogin(password) {
  try {
    const resp = await fetch("/api/admin_login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) return false;
    return !!data.ok;
  } catch {
    return false;
  }
}

async function tryServerAdminLogout() {
  try {
    await fetch("/api/admin_logout", { method: "POST" });
  } catch {}
}

async function tryServerAdminMe() {
  try {
    const resp = await fetch("/api/admin_me", { method: "GET" });
    const data = await resp.json().catch(() => ({}));
    return !!data.admin;
  } catch {
    return false;
  }
}
