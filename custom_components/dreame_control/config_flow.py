"""Flux de configuration Dreame Control.

Étend le flux du backend amont (flow_base.py, généré par la synchro) avec un
import depuis l'intégration Dreame Vacuum déjà configurée : mêmes identifiants,
sans les ressaisir. Le compte Dreamehome / Xiaomi / MOVA reste possible.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers.selector import SelectSelector, SelectSelectorConfig

from .const import CONF_DVC_KEY, DOMAIN
from .flow_base import DreameVacuumFlowHandler

TASSHACK_DOMAIN = "dreame_vacuum"
CONF_SOURCE_ENTRY = "source_entry"


class DreameControlFlowHandler(DreameVacuumFlowHandler, domain=DOMAIN):
    """Ajoute l'étape d'import au flux amont."""

    _start_done = False

    def _import_candidates(self) -> list[ConfigEntry]:
        configured = {e.unique_id for e in self.hass.config_entries.async_entries(DOMAIN)}
        return [
            e
            for e in self.hass.config_entries.async_entries(TASSHACK_DOMAIN)
            # Sans identifiant, impossible d'éviter un doublon : non proposé.
            if e.unique_id and e.unique_id not in configured and e.data
        ]

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> FlowResult:
        if user_input is None and not self._start_done and self._import_candidates():
            return await self.async_step_start()
        return await super().async_step_user(user_input)

    async def async_step_start(self, user_input: dict[str, Any] | None = None) -> FlowResult:
        """Menu : importer depuis Dreame Vacuum ou se connecter avec un compte."""
        return self.async_show_menu(step_id="start", menu_options=["import_tasshack", "account"])

    async def async_step_account(self, user_input: dict[str, Any] | None = None) -> FlowResult:
        self._start_done = True
        return await super().async_step_user(None)

    async def async_step_import_tasshack(self, user_input: dict[str, Any] | None = None) -> FlowResult:
        candidates = {e.entry_id: e for e in self._import_candidates()}
        if not candidates:
            return self.async_abort(reason="nothing_to_import")

        if user_input is None and len(candidates) > 1:
            options = [{"value": k, "label": e.title} for k, e in candidates.items()]
            return self.async_show_form(
                step_id="import_tasshack",
                data_schema=vol.Schema(
                    {vol.Required(CONF_SOURCE_ENTRY): SelectSelector(SelectSelectorConfig(options=options))}
                ),
            )

        source = candidates.get(user_input.get(CONF_SOURCE_ENTRY)) if user_input else next(iter(candidates.values()))
        if source is None:
            # Entrée choisie supprimée entre l'affichage du formulaire et sa validation.
            return self.async_abort(reason="nothing_to_import")
        await self.async_set_unique_id(source.unique_id)
        self._abort_if_unique_id_configured()
        options = {k: v for k, v in source.options.items() if k != CONF_DVC_KEY}
        return self.async_create_entry(title=source.title, data=dict(source.data), options=options)
