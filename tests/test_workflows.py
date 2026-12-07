"""Workflows du CI : YAML valide. Un fichier invalide n'est pas signalé par GitHub au
push : le workflow ne démarre simplement pas, et le CI paraît silencieux."""

from pathlib import Path

import yaml

WORKFLOWS = Path(__file__).resolve().parent.parent / ".github" / "workflows"


def test_workflows_are_valid_yaml_with_jobs():
    files = sorted(WORKFLOWS.glob("*.yml"))
    assert files
    for path in files:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        assert isinstance(data, dict), path.name
        assert data.get("jobs"), path.name
        for name, job in data["jobs"].items():
            assert job.get("runs-on") and job.get("steps"), f"{path.name}: {name}"
