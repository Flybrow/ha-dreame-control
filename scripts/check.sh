#!/usr/bin/env bash
# Toutes les vérifications avant un commit : interface (types, tests, bundle à
# jour) et Python (analyse statique, tests). S'arrête à la première erreur.
#
# Variables facultatives (environnement de test local, par ex. sous Windows) :
#   CHECK_PYTHON      interpréteur qui a pytest-homeassistant-custom-component
#   CHECK_PYTHONPATH  dossiers ajoutés à PYTHONPATH pour pytest
#   CHECK_PYTEST_ARGS options pytest supplémentaires
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n== %s\n' "$1"; }

step "Interface : types"
(cd frontend && npx tsc --noEmit)

step "Interface : tests"
(cd frontend && npx vitest run)

step "Interface : bundle à jour"
(cd frontend && npm run build --silent >/dev/null)
if ! git diff --quiet -- custom_components/dreame_control/control/www/; then
  echo "Le bundle a changé : ajoutez custom_components/dreame_control/control/www/ au commit." >&2
  exit 1
fi

step "Python : analyse statique"
"${CHECK_PYTHON:-python}" -m ruff check

step "Python : tests"
PYTHONPATH="${CHECK_PYTHONPATH:-}" "${CHECK_PYTHON:-python}" -m pytest tests -q -p no:cacheprovider ${CHECK_PYTEST_ARGS:-}

printf '\nToutes les vérifications sont passées.\n'
