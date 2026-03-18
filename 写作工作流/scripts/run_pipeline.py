import argparse
import datetime as _dt
import json
import os
from pathlib import Path
import tomllib
from string import Template
import urllib.request


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _load_toml(path: Path) -> dict:
    with path.open("rb") as f:
        return tomllib.load(f)


def _now_run_id() -> str:
    return _dt.datetime.now().strftime("%Y%m%d-%H%M%S")


def _render_template(text: str, variables: dict) -> str:
    return Template(text).safe_substitute(variables)


def _write_json(path: Path, payload: dict) -> None:
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _openai_compatible_chat_completion(
    *,
    base_url: str,
    api_key: str,
    model: str,
    messages: list[dict],
    temperature: float,
) -> dict:
    url = base_url.rstrip("/") + "/v1/chat/completions"
    req_body = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
    }
    data = json.dumps(req_body).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        raw = resp.read().decode("utf-8")
    return json.loads(raw)


def _extract_content(resp: dict) -> str:
    try:
        return resp["choices"][0]["message"]["content"]
    except Exception:
        return json.dumps(resp, ensure_ascii=False, indent=2)


def _ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def _as_str(v) -> str:
    if v is None:
        return ""
    if isinstance(v, str):
        return v
    return str(v)


def _load_project(project_dir: Path) -> tuple[dict, str]:
    cfg_path = project_dir / "project.toml"
    brief_path = project_dir / "brief.md"
    cfg = _load_toml(cfg_path)
    brief = _read_text(brief_path).strip()
    return cfg, brief


def _load_pipeline(root: Path, pipeline_path: Path) -> list[dict]:
    pipeline = _load_toml(pipeline_path)
    steps = pipeline.get("step", [])
    if not isinstance(steps, list) or not steps:
        raise ValueError(f"pipeline.toml 缺少 [[step]]：{pipeline_path}")
    normalized = []
    for s in steps:
        if "id" not in s or "prompt_path" not in s or "output_key" not in s:
            raise ValueError(f"step 缺少字段（id/prompt_path/output_key）：{s}")
        normalized.append(s)
    return normalized


def _should_run_step(step: dict, project_type: str) -> bool:
    when_any = step.get("when_type_any")
    if not when_any:
        return True
    return project_type in set(when_any)


def run_pipeline(
    *,
    root: Path,
    project_name: str,
    pipeline_path: Path,
    dry_run: bool,
    only_step: str | None,
    temperature: float,
) -> Path:
    project_dir = root / "projects" / project_name
    cfg, brief = _load_project(project_dir)

    project_id = _as_str(cfg.get("project_id") or project_name)
    project_type = _as_str(cfg.get("project_type") or "short_drama")

    steps = _load_pipeline(root, pipeline_path)

    run_dir = root / "outputs" / project_id / _now_run_id()
    _ensure_dir(run_dir)

    _write_json(
        run_dir / "00_project.json",
        {
            "project_name": project_name,
            "project_id": project_id,
            "project_type": project_type,
            "project_config": cfg,
            "brief": brief,
            "pipeline_path": str(pipeline_path),
        },
    )

    system_prompt = _read_text(root / "prompts" / "system.md").strip()

    ctx: dict[str, str] = {
        "project_id": project_id,
        "project_type": project_type,
        "audience": _as_str(cfg.get("audience")),
        "episode_count": _as_str(cfg.get("episode_count")),
        "episode_minutes": _as_str(cfg.get("episode_minutes")),
        "draft_episode": _as_str(cfg.get("draft_episode") or 1),
        "style_refs": _as_str(cfg.get("style_refs")),
        "constraints": _as_str(cfg.get("constraints")),
        "brief": brief,
    }

    base_url = os.getenv("WRITERFLOW_BASE_URL", "https://api.openai.com")
    api_key = os.getenv("WRITERFLOW_API_KEY", "").strip()
    model = os.getenv("WRITERFLOW_MODEL", "gpt-4.1-mini")

    for idx, step in enumerate(steps, start=1):
        step_id = step["id"]
        if only_step and step_id != only_step:
            continue
        if not _should_run_step(step, project_type):
            continue

        prompt_path = root / step["prompt_path"]
        prompt_tpl = _read_text(prompt_path).strip()
        rendered = _render_template(prompt_tpl, ctx).strip()

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": rendered},
        ]

        if dry_run or not api_key:
            content = (
                "【干跑模式输出】\n\n"
                "未检测到 WRITERFLOW_API_KEY，已跳过真实模型调用。\n\n"
                "你可以把下面的“本步提示词”复制到任意模型对话里获取真实产物。\n\n"
                "## 本步提示词\n\n"
                + rendered
                + "\n"
            )
            raw_resp = {"dry_run": True, "messages": messages}
        else:
            raw_resp = _openai_compatible_chat_completion(
                base_url=base_url,
                api_key=api_key,
                model=model,
                messages=messages,
                temperature=temperature,
            )
            content = _extract_content(raw_resp).strip() + "\n"

        md_path = run_dir / f"{idx:02d}_{step_id}.md"
        json_path = run_dir / f"{idx:02d}_{step_id}.json"

        md_path.write_text(content, encoding="utf-8")
        _write_json(
            json_path,
            {
                "step_id": step_id,
                "prompt_path": str(prompt_path),
                "output_key": step["output_key"],
                "project_id": project_id,
                "project_type": project_type,
                "base_url": base_url,
                "model": model,
                "temperature": temperature,
                "rendered_prompt": rendered,
                "raw_response": raw_resp,
            },
        )

        ctx[step["output_key"]] = content

    return run_dir


def main() -> None:
    root = Path(__file__).resolve().parents[1]

    p = argparse.ArgumentParser()
    p.add_argument("--project", required=True, help="projects/ 下的项目目录名，例如 demo")
    p.add_argument("--pipeline", default="workflow/pipeline.toml", help="流程定义文件路径")
    p.add_argument("--dry-run", action="store_true", help="不调用模型，只落盘提示词与占位输出")
    p.add_argument("--only-step", default=None, help="只运行某一步（按 step.id 匹配）")
    p.add_argument("--temperature", type=float, default=0.7)
    args = p.parse_args()

    run_dir = run_pipeline(
        root=root,
        project_name=args.project,
        pipeline_path=(root / args.pipeline),
        dry_run=bool(args.dry_run),
        only_step=args.only_step,
        temperature=float(args.temperature),
    )

    print(str(run_dir))


if __name__ == "__main__":
    main()
