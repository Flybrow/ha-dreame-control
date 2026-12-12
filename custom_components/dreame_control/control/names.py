"""Comparaison de noms donnés par l'utilisateur (pièces, zones de nettoyage)."""

from __future__ import annotations

import re
import unicodedata


def norm(text: str) -> str:
    """Nom sans accents, majuscules ni ponctuation : deux noms « pareils » à l'oral sont égaux."""
    text = unicodedata.normalize("NFD", text.lower())
    # Lettres de toutes les écritures gardées (un nom non latin ne devient pas vide).
    text = re.sub(r"[\W_]", " ", "".join(c for c in text if unicodedata.category(c) != "Mn"))
    return re.sub(r"\s+", " ", text).strip()
