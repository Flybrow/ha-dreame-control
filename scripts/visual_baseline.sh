#!/usr/bin/env bash
# Images de référence de la comparaison visuelle, reprises d'un passage du CI.
#
# Les références sont produites sur le CI (polices et Chrome du CI). Quand l'interface
# change volontairement, le job « visual » échoue et joint ses captures (artefact
# « visual-diff ») : ce script les télécharge et les met en place comme références.
#
#   scripts/visual_baseline.sh [identifiant du passage]   (défaut : dernier passage en échec de la branche)
#
# Regarder les images avant de commiter : ce sont elles qui feront foi.
set -euo pipefail
cd "$(dirname "$0")/.."

run="${1:-$(gh run list --branch "$(git branch --show-current)" --workflow Validate --status failure --limit 1 --json databaseId --jq '.[0].databaseId')}"
[ -n "$run" ] || { echo "Aucun passage en échec sur cette branche (rien à reprendre)." >&2; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
gh run download "$run" --name visual-diff --dir "$tmp"
mkdir -p frontend/visual/baseline
count=0
for shot in "$tmp"/*.png; do
  case "$shot" in *.diff.png) continue ;; esac
  cp "$shot" frontend/visual/baseline/
  count=$((count + 1))
done
echo "$count référence(s) mises à jour depuis le passage $run : frontend/visual/baseline/"
