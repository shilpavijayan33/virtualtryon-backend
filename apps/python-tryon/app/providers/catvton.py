import base64
import mimetypes
from pathlib import Path
from shlex import split
from shutil import which
from subprocess import run
from tempfile import NamedTemporaryFile
from time import perf_counter

from app.config import Settings
from app.schemas import TryOnGenerateRequest, TryOnGenerateResponse
from app.utils import prepare_input_asset

from .base import TryOnProvider
from .mock import MockTryOnProvider


class CatVTONProvider(TryOnProvider):
    name = "catvton"
    required_placeholders = {
        "{person_image}",
        "{garment_image}",
        "{output_image}",
        "{model_path}",
        "{device}",
    }

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def health(self) -> dict[str, object]:
        diagnostics = self._runtime_diagnostics()

        return {
            "provider": self.name,
            "ready": diagnostics["ready"],
            "device": self.settings.catvton_device,
            "modelPathConfigured": diagnostics["modelPathConfigured"],
            "modelPathExists": diagnostics["modelPathExists"],
            "commandConfigured": diagnostics["commandConfigured"],
            "commandExecutable": diagnostics["commandExecutable"],
            "simulated": diagnostics["simulated"],
            "timeoutSeconds": self.settings.catvton_timeout_seconds,
            "issues": diagnostics["issues"],
            "note": diagnostics["note"],
        }

    def generate(self, payload: TryOnGenerateRequest) -> TryOnGenerateResponse:
        if not self.settings.catvton_enabled:
            fallback = MockTryOnProvider()
            result = fallback.generate(payload)
            result.metadata["provider"] = f"{self.name}-fallback"
            result.metadata["note"] = (
                "CatVTON is scaffolded but not enabled, so the service returned "
                "the mock preview provider."
            )
            return result

        diagnostics = self._runtime_diagnostics()

        if not diagnostics["ready"]:
            raise RuntimeError(
                "CatVTON runtime is not ready: "
                + "; ".join(diagnostics["issues"])
            )

        person_path = prepare_input_asset(payload.userImageUrl, suffix=".jpg")
        garment_path = prepare_input_asset(payload.productImageUrl, suffix=".jpg")

        with NamedTemporaryFile(delete=False, suffix=".png") as output_file:
            output_path = output_file.name

        command = self.settings.catvton_command.format(
            person_image=person_path,
            garment_image=garment_path,
            output_image=output_path,
            model_path=self.settings.catvton_model_path,
            device=self.settings.catvton_device,
        )

        started_at = perf_counter()
        completed = run(
            split(command),
            capture_output=True,
            text=True,
            check=False,
            timeout=self.settings.catvton_timeout_seconds,
        )
        processing_time_ms = int((perf_counter() - started_at) * 1000)

        if completed.returncode != 0:
            raise RuntimeError(
                "CatVTON command failed: "
                + (completed.stderr.strip() or completed.stdout.strip() or "unknown error")
            )

        if not Path(output_path).exists():
            raise RuntimeError("CatVTON command finished without producing an output image")

        output_url = self._build_output_data_url(output_path)

        return TryOnGenerateResponse(
            outputUrl=output_url,
            processingTimeMs=processing_time_ms,
            metadata={
                "provider": self.name,
                "simulated": diagnostics["simulated"],
                "productName": payload.productName,
                "device": self.settings.catvton_device,
                "commandConfigured": True,
                "modelPath": self.settings.catvton_model_path,
                "outputMode": "data-url",
            },
        )

    def _build_output_data_url(self, output_path: str) -> str:
        output_file = Path(output_path).resolve()
        content_type = mimetypes.guess_type(output_file.name)[0] or "image/png"
        encoded = base64.b64encode(output_file.read_bytes()).decode("ascii")
        return f"data:{content_type};base64,{encoded}"

    def _runtime_diagnostics(self) -> dict[str, object]:
        issues: list[str] = []
        model_path_configured = bool(self.settings.catvton_model_path)
        model_path_exists = (
            Path(self.settings.catvton_model_path).exists()
            if model_path_configured
            else False
        )
        command_configured = bool(self.settings.catvton_command)
        executable = None
        simulated = False

        if not self.settings.catvton_enabled:
            issues.append("CATVTON_ENABLED is false")

        if not model_path_configured:
            issues.append("CATVTON_MODEL_PATH is not configured")
        elif not model_path_exists:
            issues.append("CATVTON_MODEL_PATH does not exist")

        if not command_configured:
            issues.append("CATVTON_COMMAND is not configured")
        else:
            missing_placeholders = sorted(
                placeholder
                for placeholder in self.required_placeholders
                if placeholder not in self.settings.catvton_command
            )

            if missing_placeholders:
                issues.append(
                    "CATVTON_COMMAND is missing placeholders: "
                    + ", ".join(missing_placeholders)
                )

            if (
                "catvton_runner.py" in self.settings.catvton_command
                and "--runtime-command" not in self.settings.catvton_command
            ):
                simulated = True

            try:
                executable_candidate = split(self.settings.catvton_command)[0]
            except ValueError:
                executable_candidate = ""
                issues.append("CATVTON_COMMAND could not be parsed")

            if executable_candidate:
                if "/" in executable_candidate:
                    executable_path = Path(executable_candidate)
                    executable = str(executable_path)
                    if not executable_path.exists():
                        issues.append(
                            "CATVTON_COMMAND executable path does not exist"
                        )
                else:
                    executable = which(executable_candidate)
                    if executable is None:
                        issues.append(
                            "CATVTON_COMMAND executable is not on PATH"
                        )

        ready = len(issues) == 0

        return {
            "ready": ready,
            "issues": issues,
            "modelPathConfigured": model_path_configured,
            "modelPathExists": model_path_exists,
            "commandConfigured": command_configured,
            "commandExecutable": executable,
            "simulated": simulated,
            "note": (
                "CatVTON wrapper is configured, but it is still running in simulated copy mode."
                if ready and simulated
                else "CatVTON runtime is configured and ready."
                if ready
                else "CatVTON runtime needs additional local setup before it can be enabled."
            ),
        }
