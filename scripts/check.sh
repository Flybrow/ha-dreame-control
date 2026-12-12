#!/usr/bin/env bash
# Toutes les vérifications avant un commit : interface (types, tests, bundle à
# jour) et Python (analyse statique, tests). S'arrête à la première erreur.
#
# Variables facultatives (environnement de test local, par ex. sous Windows) :
#   CHECK_SYNC=1      relance aussi la synchro amont et vérifie qu'elle ne change rien (comme le CI)
#   CHECK_PYTHON      interpréteur qui a pytest-homeassistant-custom-component
#   CHECK_PYTHONPATH  dossiers ajoutés à PYTHONPATH pour pytest
#   CHECK_PYTEST_ARGS options pytest supplémentaires
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n== %s\n' "$1"; }

step "Interface : types"
(cd frontend && npx tsc --noEmit)

step "Interface : tests et couverture"
(cd frontend && npx vitest run --coverage)

step "Interface : bundle à jour"
(cd frontend && npm run build --silent >/dev/null)
# Écart avec l'index (fichiers modifiés ou retirés) et morceaux à la demande nouveaux, non
# encore ajoutés (invisibles pour git diff). Ce qui est déjà indexé pour le commit est à jour.
if ! git diff --quiet -- custom_components/dreame_control/control/www/ ||
  [ -n "$(git ls-files --others --exclude-standard -- custom_components/dreame_control/control/www/)" ]; then
  echo "Le bundle a changé : ajoutez custom_components/dreame_control/control/www/ au commit." >&2
  exit 1
fi

step "Python : analyse statique"
# Même version que le CI (des règles changent d'une version à l'autre).
ruff_version="$("${CHECK_PYTHON:-python}" -m ruff --version 2>/dev/null | awk '{print $2}' || true)"
if [ "$ruff_version" != "0.17.6" ]; then
  echo "Attention : ruff ${ruff_version:-absent} installé, le CI utilise 0.17.6 (pip install ruff==0.17.6) ; l'analyse ci-dessous échouera si ruff est absent." >&2
fi
"${CHECK_PYTHON:-python}" -m ruff check

if [ "${CHECK_SYNC:-0}" = "1" ]; then
  # Comme le job CI « sync » : le code amont généré doit être exactement ce que produit
  # le script (aucune modification à la main). Télécharge l'amont : facultatif.
  # Comparaison avant / après la synchro : vos propres modifications en cours (control/…)
  # ne sont pas prises pour un écart.
  step "Code amont généré = script de synchro"
  before="$(git diff -- custom_components/ upstream/; git ls-files --others --exclude-standard -- custom_components/ upstream/)"
  "${CHECK_PYTHON:-python}" scripts/sync_upstream.py
  after="$(git diff -- custom_components/ upstream/; git ls-files --others --exclude-standard -- custom_components/ upstream/)"
  if [ "$before" != "$after" ]; then
    echo "Le code amont généré diffère du script (modification à la main, ou synchro à commiter)." >&2
    exit 1
  fi
fi

step "Python : tests et couverture"
# Couverture du code propre au projet ; échoue sous le plancher de .coveragerc.
PYTHONPATH="${CHECK_PYTHONPATH:-}" "${CHECK_PYTHON:-python}" -m pytest tests -q -p no:cacheprovider --cov --cov-report=term ${CHECK_PYTEST_ARGS:-}

printf '\nToutes les vérifications sont passées.\n'
