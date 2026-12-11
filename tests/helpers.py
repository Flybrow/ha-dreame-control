"""Outils communs aux tests."""

from types import SimpleNamespace
from unittest.mock import patch


def serving(module, device):
    """Les commandes du `module` trouvent `device` comme appareil du robot (get_coordinator)."""
    return patch.object(module, "get_coordinator", return_value=SimpleNamespace(device=device))
