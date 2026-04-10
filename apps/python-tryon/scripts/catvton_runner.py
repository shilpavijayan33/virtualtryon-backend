#!/usr/bin/env python3

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Stable local wrapper for CatVTON-style inference commands. "
            "Use this script as the CATVTON_COMMAND target so the FastAPI "
            "service only needs one consistent interface."
        )
    )
    parser.add_argument("--person", required=True, help="Resolved local person image path")
    parser.add_argument("--garment", required=True, help="Resolved local garment image path")
    parser.add_argument("--output", required=True, help="Output image path to write")
    parser.add_argument("--model-path", required=True, help="CatVTON model directory or file")
    parser.add_argument("--device", default="cpu", help="Inference device, e.g. cpu or cuda")
    parser.add_argument(
        "--mode",
        choices=["copy-person", "copy-garment"],
        default="copy-person",
        help=(
            "Safe local fallback behavior until the real CatVTON runtime is wired in. "
            "'copy-person' copies the uploaded person image to the output; "
            "'copy-garment' copies the garment image."
        ),
    )
    parser.add_argument(
        "--runtime-command",
        default="",
        help=(
            "Optional real CatVTON runtime command template. "
            "It may include {person}, {garment}, {output}, {model_path}, and {device}."
        ),
    )
    return parser


def ensure_file(path_value: str, label: str) -> Path:
    path = Path(path_value).expanduser().resolve()
    if not path.exists() or not path.is_file():
        raise FileNotFoundError(f"{label} does not exist: {path}")
    return path


def ensure_parent(path_value: str) -> Path:
    path = Path(path_value).expanduser().resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def run_copy_mode(person: Path, garment: Path, output: Path, mode: str) -> None:
    source = person if mode == "copy-person" else garment
    shutil.copyfile(source, output)


def run_external_runtime(
    runtime_command: str,
    person: Path,
    garment: Path,
    output: Path,
    model_path: str,
    device: str,
) -> int:
    import shlex
    import subprocess

    formatted = runtime_command.format(
      person=str(person),
      garment=str(garment),
      output=str(output),
      model_path=model_path,
      device=device,
    )
    completed = subprocess.run(
        shlex.split(formatted),
        check=False,
        capture_output=True,
        text=True,
    )

    if completed.stdout.strip():
        print(completed.stdout.strip())

    if completed.returncode != 0:
        error_message = completed.stderr.strip() or "runtime command failed"
        print(error_message, file=sys.stderr)

    return completed.returncode


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()

    try:
        person = ensure_file(args.person, "Person image")
        garment = ensure_file(args.garment, "Garment image")
        output = ensure_parent(args.output)
    except FileNotFoundError as error:
        print(str(error), file=sys.stderr)
        return 1

    model_path = str(Path(args.model_path).expanduser().resolve())

    if args.runtime_command:
        return run_external_runtime(
            runtime_command=args.runtime_command,
            person=person,
            garment=garment,
            output=output,
            model_path=model_path,
            device=args.device,
        )

    run_copy_mode(
        person=person,
        garment=garment,
        output=output,
        mode=args.mode,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
