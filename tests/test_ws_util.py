"""Échecs des commandes : rendus à l'interface ; un bogue est journalisé avec sa pile d'appels."""

import logging
from types import SimpleNamespace

from custom_components.dreame_control.control.robot_ops import RobotError
from custom_components.dreame_control.control.ws_util import ws_guard


class Connection:
    def __init__(self) -> None:
        self.errors: list[tuple] = []

    def send_error(self, msg_id, code, message) -> None:
        self.errors.append((msg_id, code, message))


async def test_unexpected_error_logged_with_traceback_expected_without(caplog):
    @ws_guard
    async def buggy(hass, connection, msg):
        raise KeyError("segments")

    @ws_guard
    async def refused(hass, connection, msg):
        raise RobotError("busy", "Robot busy")

    connection = Connection()
    with caplog.at_level(logging.WARNING):
        await buggy(SimpleNamespace(), connection, {"id": 1, "type": "dreame_control/rooms/edit"})
        await refused(SimpleNamespace(), connection, {"id": 2, "type": "dreame_control/rooms/edit"})
    assert connection.errors == [(1, "failed", "'segments'"), (2, "busy", "Robot busy")]
    bug = [r for r in caplog.records if "a échoué" in r.getMessage()]
    assert len(bug) == 1 and bug[0].exc_info and bug[0].exc_info[0] is KeyError


async def test_expected_failure_logged_on_one_line(caplog):
    from homeassistant.exceptions import HomeAssistantError

    @ws_guard
    async def offline(hass, connection, msg):
        raise HomeAssistantError("robot injoignable")

    with caplog.at_level(logging.WARNING):
        await offline(SimpleNamespace(), Connection(), {"id": 1, "type": "dreame_control/maps/action"})
    record = next(r for r in caplog.records if "a échoué" in r.getMessage())
    assert not record.exc_info
