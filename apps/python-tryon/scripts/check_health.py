#!/usr/bin/env python3

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path
from shlex import split
from shutil import which
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


SCRIPT_DIR = Path(__file__).resolve().parent
APP_DIR = SCRIPT_DIR.parent


def load_local_env() -> None:
    env_file = APP_DIR / ".env.local"
    if not env_file.exists():
        return

    command = [
        "bash",
        "-lc",
        f"set -a && source '{env_file}' && python3 - <<'PY'\n"
        "import json, os\n"
        "print(json.dumps(dict(os.environ)))\n"
        "PY",
    ]
    completed = subprocess.run(
        command,
        capture_output=True,
        text=True,
        check=False,
        cwd=APP_DIR,
    )
    if completed.returncode != 0:
        return

    try:
        exported = json.loads(completed.stdout)
    except json.JSONDecodeError:
        return

    for key, value in exported.items():
        if key.startswith(("TRYON_", "CATVTON_")):
            os.environ[key] = value


def load_local_provider_health() -> dict[str, object]:
    provider = (os.getenv("TRYON_PROVIDER", "mock").strip().lower() or "mock")

    if provider != "catvton":
        return {
            "provider": provider,
            "ready": True,
            "status": "ready",
            "source": "local-config",
            "issues": [],
            "note": "Mock try-on provider is selected and does not require extra setup.",
        }

    enabled = os.getenv("CATVTON_ENABLED", "false").lower() == "true"
    model_path = os.getenv("CATVTON_MODEL_PATH", "").strip()
    device = os.getenv("CATVTON_DEVICE", "cpu").strip() or "cpu"
    command = os.getenv("CATVTON_COMMAND", "").strip()
    timeout_seconds = int(os.getenv("CATVTON_TIMEOUT_SECONDS", "180").strip() or "180")
    simulated = "catvton_runner.py" in command and "--runtime-command" not in command

    issues: list[str] = []
    model_path_configured = bool(model_path)
    model_path_exists = Path(model_path).exists() if model_path_configured else False
    command_configured = bool(command)
    command_executable: str | None = None
    required_placeholders = {
        "{person_image}",
        "{garment_image}",
        "{output_image}",
        "{model_path}",
        "{device}",
    }

    if not enabled:
        issues.append("CATVTON_ENABLED is false")

    if not model_path_configured:
        issues.append("CATVTON_MODEL_PATH is not configured")
    elif not model_path_exists:
        issues.append("CATVTON_MODEL_PATH does not exist")

    if not command_configured:
        issues.append("CATVTON_COMMAND is not configured")
    else:
        missing_placeholders = sorted(
            placeholder for placeholder in required_placeholders if placeholder not in command
        )
        if missing_placeholders:
            issues.append(
                "CATVTON_COMMAND is missing placeholders: "
                + ", ".join(missing_placeholders)
            )

        try:
            executable_candidate = split(command)[0]
        except ValueError:
            executable_candidate = ""
            issues.append("CATVTON_COMMAND could not be parsed")

        if executable_candidate:
            if "/" in executable_candidate:
                executable_path = Path(executable_candidate)
                command_executable = str(executable_path)
                if not executable_path.exists():
                    issues.append("CATVTON_COMMAND executable path does not exist")
            else:
                command_executable = which(executable_candidate)
                if command_executable is None:
                    issues.append("CATVTON_COMMAND executable is not on PATH")

    ready = len(issues) == 0
    return {
        "provider": provider,
        "ready": ready,
        "status": "ready" if ready else "degraded",
        "source": "local-config",
        "device": device,
        "modelPathConfigured": model_path_configured,
        "modelPathExists": model_path_exists,
        "commandConfigured": command_configured,
        "commandExecutable": command_executable,
        "simulated": simulated,
        "timeoutSeconds": timeout_seconds,
        "issues": issues,
        "note": (
            "CatVTON wrapper is configured, but it is still running in simulated copy mode."
            if ready and simulated
            else "CatVTON runtime is configured and ready."
            if ready
            else "CatVTON runtime needs additional local setup before it can be enabled."
        ),
    }


def main() -> int:
    load_local_env()
    base_url = os.getenv("TRYON_SERVICE_URL", "http://localhost:8000").rstrip("/")
    request = Request(
        f"{base_url}/health/inference-check",
        data=b"{}",
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urlopen(request, timeout=10) as response:
            payload = json.loads(response.read().decode("utf-8"))
            payload["source"] = "http"
    except HTTPError as error:
        print(f"Health check failed with HTTP {error.code}", file=sys.stderr)
        return 1
    except URLError as error:
        payload = load_local_provider_health()
        payload["warning"] = (
            f"Unable to reach try-on service over HTTP ({error.reason}); "
            "returned local provider diagnostics instead."
        )

    print(json.dumps(payload, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
