"""Paquet installé par HACS (seul custom_components/dreame_control/ est copié) : avis de
licence présents et identiques aux originaux du dépôt."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = ROOT / "custom_components" / "dreame_control"
LF = bytes((10,))
CRLF = bytes((13, 10))


def _text(path: Path) -> bytes:
    return path.read_bytes().replace(CRLF, LF)


def test_licence_notices_shipped_in_package():
    for root_name, package_name in (
        ("LICENSE", "LICENSE"),
        ("THIRD_PARTY_NOTICES", "THIRD_PARTY_NOTICES"),
        ("upstream/LICENSE", "LICENSE.upstream"),
    ):
        assert (PACKAGE / package_name).exists(), package_name
        assert _text(PACKAGE / package_name) == _text(ROOT / root_name), package_name


def test_third_party_notices_cover_bundled_libraries():
    notices = _text(ROOT / "THIRD_PARTY_NOTICES").decode("utf-8")
    # Bibliothèques réellement incluses dans le bundle de l'interface.
    for needle in ("Lit", "BSD-3-Clause", "Copyright (c) 2017 Google LLC", "@mdi/js", "Apache License 2.0", "Tasshack"):
        assert needle in notices, needle
    # Apache-2.0 §4(a) : une copie du texte de la licence accompagne les icônes.
    for needle in ("TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION", "END OF TERMS AND CONDITIONS"):
        assert needle in notices, needle
