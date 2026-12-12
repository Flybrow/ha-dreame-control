"""Programmations enregistrées dans le robot (propriété SCHEDULE)."""

import re
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest

from custom_components.dreame_control.control import robot_schedules
from custom_components.dreame_control.control.robot_ops import RobotError
from custom_components.dreame_control.control.robot_schedules import split_tasks, with_task
from custom_components.dreame_control.dreame.types import DreameVacuumProperty
from tests.helpers import serving

# Valeur réelle d'un D10 Plus : samedi 10:30 Cuisine + Séjour (carte 3), tous les jours
# 20:09 complet, une fois 23:10 désactivée.
REAL = "2-1-10:30-0000001-1-3-3-3-1,2;1-1-20:09-1111111-1-0-3-3-0;3-0-23:10-0000000-0-0-3-3-0"


def _task(**changes):
    task = {
        "enabled": True,
        "time": "09:00",
        "days": "0111110",
        "once": False,
        "map_id": 3,
        "suction": 2,
        "water": 3,
        "rooms": [],
    }
    task.update(changes)
    return task


def test_new_task_gets_the_first_free_id_and_others_are_kept_verbatim():
    value, task_id = with_task(REAL, _task())
    assert task_id == 4
    # Complet : carte 0 et pièces 0, comme l'appli ; les autres tâches inchangées.
    assert value == REAL + ";4-1-09:00-0111110-1-0-2-3-0"


def test_rooms_task_keeps_its_map():
    value, _ = with_task("", _task(rooms=[2, 1], days="0000001"))
    assert value == "1-1-09:00-0000001-1-3-2-3-2,1"


def test_edit_replaces_only_that_task():
    value, task_id = with_task(REAL, _task(id=1, time="20:30", days="1111111"))
    assert task_id == 1
    assert value.split(";") == [
        "2-1-10:30-0000001-1-3-3-3-1,2",
        "1-1-20:30-1111111-1-0-2-3-0",
        "3-0-23:10-0000000-0-0-3-3-0",
    ]


def test_disable_then_enable():
    value, _ = with_task(REAL, _task(id=2, enabled=False, time="10:30", days="0000001", rooms=[1, 2], suction=3))
    assert value.split(";")[0] == "2-0-10:30-0000001-1-3-3-3-1,2"
    assert with_task(value, _task(id=2, time="10:30", days="0000001", rooms=[1, 2], suction=3))[0] == REAL


def test_once_clears_the_days():
    value, _ = with_task("", _task(once=True))
    assert value == "1-1-09:00-0000000-0-0-2-3-0"


def test_weekly_needs_a_day():
    with pytest.raises(RobotError):
        with_task("", _task(days="0000000"))


def test_state_two_and_extra_fields_are_kept():
    raw = "5-2-08:00-1000000-1-0-1-2-0-7-8"
    value, _ = with_task(raw, _task(id=5, time="08:15", days="1000000", suction=1, water=2))
    assert value == "5-2-08:15-1000000-1-0-1-2-0-7-8"
    # Désactivée : « 0 », champs en plus toujours gardés.
    assert with_task(raw, _task(id=5, enabled=False, time="08:00", days="1000000", suction=1, water=2))[0] == (
        "5-0-08:00-1000000-1-0-1-2-0-7-8"
    )


def test_unknown_or_vanished_task_is_refused():
    with pytest.raises(RobotError) as err:
        with_task(REAL, _task(id=9))
    assert err.value.code == "not_found"
    # Liste illisible : jamais réécrite.
    with pytest.raises(RobotError) as err:
        with_task("1-1-10:00", _task())
    assert err.value.code == "unknown_format"
    assert split_tasks(None) == [] and split_tasks("") == []


def _device(raw=REAL, connected=True, ok=True):
    device = MagicMock()
    device.device_connected = connected
    device.get_property.side_effect = lambda prop: raw if prop is DreameVacuumProperty.SCHEDULE else None
    device.set_property.return_value = ok
    device.delete_scheduled_task.return_value = {"code": 0}
    return device


async def _send(hass, hass_ws_client, device, payload):
    robot_schedules.register(hass)
    client = await hass_ws_client(hass)
    with serving(robot_schedules, device):
        await client.send_json({"id": 1, "entry_id": "e1", **payload})
        return await client.receive_json()


async def test_ws_save_writes_the_whole_list(hass, hass_ws_client):
    device = _device()
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/save", "task": _task()})
    assert msg["success"], msg
    assert msg["result"] == {"id": 4}
    device.set_property.assert_called_once_with(DreameVacuumProperty.SCHEDULE, REAL + ";4-1-09:00-0111110-1-0-2-3-0")


async def test_ws_save_refused_by_the_robot(hass, hass_ws_client):
    msg = await _send(hass, hass_ws_client, _device(ok=False), {"type": "dreame_control/robot_schedule/save", "task": _task()})
    assert msg["error"]["code"] == "refused"


async def test_ws_offline_or_unsupported(hass, hass_ws_client):
    msg = await _send(hass, hass_ws_client, _device(connected=False), {"type": "dreame_control/robot_schedule/save", "task": _task()})
    assert msg["error"]["code"] == "offline"
    msg = await _send(hass, hass_ws_client, _device(raw=None), {"type": "dreame_control/robot_schedule/save", "task": _task()})
    assert msg["error"]["code"] == "unsupported"


async def test_ws_save_rejects_bad_input(hass, hass_ws_client):
    device = _device()
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/save", "task": _task(time="9:00")})
    assert not msg["success"]
    device.set_property.assert_not_called()


async def test_ws_delete(hass, hass_ws_client):
    device = _device()
    device.status.schedule = [SimpleNamespace(id=2), SimpleNamespace(id=1), SimpleNamespace(id=3)]
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 3})
    assert msg["success"], msg
    device.delete_scheduled_task.assert_called_once_with(3)


async def test_ws_delete_unknown_or_refused(hass, hass_ws_client):
    device = _device()
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 7})
    assert msg["error"]["code"] == "not_found"
    device.delete_scheduled_task.assert_not_called()
    device.delete_scheduled_task.return_value = {"code": -1}
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 3})
    assert msg["error"]["code"] == "refused"


async def test_non_admin_cannot_write(hass, hass_ws_client, hass_read_only_access_token):
    robot_schedules.register(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    device = _device()
    with serving(robot_schedules, device):
        await client.send_json({"id": 1, "type": "dreame_control/robot_schedule/delete", "entry_id": "e1", "schedule_id": 1})
        msg = await client.receive_json()
    assert not msg["success"]
    device.delete_scheduled_task.assert_not_called()


def test_interface_reads_the_upstream_attribute_fields():
    """L'interface lit l'attribut `schedule` (ScheduledTask.as_dict) : mêmes noms de champs."""
    from dataclasses import fields
    from pathlib import Path

    from custom_components.dreame_control.dreame.types import ScheduledTask

    names = {f.name for f in fields(ScheduledTask)}
    source = (Path(__file__).parents[1] / "frontend/src/views/robot-schedules.ts").read_text(encoding="utf-8")
    for name in ("id", "enabled", "invalid", "time", "repeats", "once", "map_id", "suction_level", "water_volume", "options"):
        assert name in names
        assert re.search(rf"\bt\??\.{name}\b", source), name


async def test_ws_save_unchanged_is_not_an_error(hass, hass_ws_client):
    """Programmation ouverte puis enregistrée telle quelle : l'amont renvoie « échec » sans
    rien envoyer quand la valeur ne change pas ; ce n'est pas un refus du robot."""
    device = _device()
    device.set_property.side_effect = lambda prop, value: value != REAL
    task = _task(id=2, time="10:30", days="0000001", rooms=[1, 2], suction=3)
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/save", "task": task})
    assert msg["success"], msg
    assert msg["result"] == {"id": 2}
    device.set_property.assert_not_called()


@pytest.mark.parametrize("bad", [{"time": "10:30-1"}, {"time": "10:30;9"}, {"days": "11111110"}, {"days": "0000001-1"}])
async def test_ws_save_rejects_trailing_text(hass, hass_ws_client, bad):
    device = _device()
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/save", "task": _task(**bad)})
    assert not msg["success"]
    device.set_property.assert_not_called()


async def test_ws_toggle_changes_only_the_state(hass, hass_ws_client):
    raw = "5-2-08:00-1000000-1-7-1-2-0-9;6-1-09:00-0000000-0-0-1-2-0"
    device = _device(raw=raw)
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 5, "enabled": False})
    assert msg["success"], msg
    # Carte 7 d'un nettoyage complet, champ en plus : gardés tels quels.
    device.set_property.assert_called_once_with(DreameVacuumProperty.SCHEDULE, "5-0-08:00-1000000-1-7-1-2-0-9;6-1-09:00-0000000-0-0-1-2-0")


async def test_ws_toggle_already_in_that_state_or_unknown(hass, hass_ws_client):
    device = _device(raw="5-2-08:00-1000000-1-7-1-2-0-9;6-1-09:00-0000000-0-0-1-2-0")
    # Déjà activée (« 2 ») : rien à écrire.
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 5, "enabled": True})
    assert msg["success"], msg
    device.set_property.assert_not_called()
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 8, "enabled": True})
    assert msg["error"]["code"] == "not_found"


class _StaleRobot:
    """Mémoire amont (`value`) qu'une relecture en retard remet à l'ancienne liste (`stale`) ;
    liste réellement dans le robot (`robot`), modifiable depuis l'appli Dreame (`app`)."""

    device_connected = True

    def __init__(self, raw):
        self.value = raw
        self.robot = raw
        self.rereads = 0
        self.writes = []
        self.deleted = []
        self.status = SimpleNamespace(schedule=[])
        self._parse()

    def _parse(self):
        self.status.schedule = [SimpleNamespace(id=int(t.split("-")[0])) for t in self.value.split(";") if t]

    def get_property(self, prop):
        return self.value if prop is DreameVacuumProperty.SCHEDULE else None

    def set_property(self, prop, value):
        # Comme l'amont : rien n'est envoyé (« échec ») si sa mémoire a déjà cette valeur.
        if value == self.value:
            return False
        self.writes.append(value)
        self.value = self.robot = value
        self._parse()
        return True

    def stale(self, raw):
        self.value = raw
        self._parse()

    def app(self, raw):
        """Modification faite dans l'appli Dreame : le robot l'a, pas la mémoire amont."""
        self.robot = raw

    def _request_properties(self, props):
        assert props == [DreameVacuumProperty.SCHEDULE]
        self.rereads += 1
        self.value = self.robot
        self._parse()
        return True

    def delete_scheduled_task(self, task_id):
        assert any(t.id == task_id for t in self.status.schedule), "l'amont refuserait : NotFoundException"
        self.deleted.append(task_id)
        self.value = self.robot = ";".join(t for t in self.value.split(";") if t and int(t.split("-")[0]) != task_id)
        self._parse()
        return {"code": 0}


async def test_stale_reread_after_create_does_not_lose_the_new_schedule(hass, hass_ws_client):
    robot = _StaleRobot(REAL)
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/save", "task": _task()})
    assert msg["result"] == {"id": 4}
    robot.stale(REAL)  # relecture en retard : la n°4 a disparu de la mémoire
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 1, "enabled": False})
    assert msg["success"], msg
    assert robot.writes[-1].split(";") == [
        "2-1-10:30-0000001-1-3-3-3-1,2",
        "1-0-20:09-1111111-1-0-3-3-0",
        "3-0-23:10-0000000-0-0-3-3-0",
        "4-1-09:00-0111110-1-0-2-3-0",
    ]
    # Et la nouvelle reste modifiable et supprimable (pas de « n'existe plus »).
    robot.stale(REAL)
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 4})
    assert msg["success"], msg
    assert robot.deleted == [4]


async def test_stale_reread_after_delete_does_not_bring_it_back(hass, hass_ws_client):
    robot = _StaleRobot(REAL)
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 3})
    assert msg["success"], msg
    robot.stale(REAL)  # relecture en retard : la n°3 est revenue en mémoire
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 1, "enabled": False})
    assert msg["success"], msg
    assert "3-0-23:10" not in robot.writes[-1]


async def test_undo_right_after_a_change_reaches_the_robot(hass, hass_ws_client):
    """Désactiver, relecture en retard (mémoire amont = activée), réactiver : le robot reçoit bien
    la réactivation (sinon l'amont, qui croit l'avoir déjà, n'enverrait rien)."""
    robot = _StaleRobot(REAL)
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 2, "enabled": False})
    assert msg["success"], msg
    robot.stale(REAL)
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 2, "enabled": True})
    assert msg["success"], msg
    assert robot.writes[-1] == REAL
    assert robot.value == REAL


async def test_last_written_list_is_the_base_only_for_a_while(hass, hass_ws_client):
    robot = _StaleRobot(REAL)
    clock = [1000.0]
    # Horloge du module seulement (pas celle de la boucle asyncio de HA).
    with patch.object(robot_schedules, "time", SimpleNamespace(monotonic=lambda: clock[0])):
        await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 3})
        # Plus tard, la programmation a été recréée dans l'appli Dreame : le robot fait foi.
        clock[0] += robot_schedules.RECENT_S + 1
        robot.app(REAL)
        msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 1, "enabled": False})
    assert msg["success"], msg
    assert "3-0-23:10" in robot.writes[-1]


async def test_changes_made_in_the_dreame_app_are_reread_before_writing(hass, hass_ws_client):
    """Copie amont non relue depuis des heures : une programmation supprimée dans l'appli ne
    revient pas, une ajoutée n'est pas perdue de la liste envoyée."""
    robot = _StaleRobot(REAL)
    added = "5-1-07:00-1000000-1-0-1-2-0"
    robot.app(";".join([*REAL.split(";")[1:], added]))  # n°2 supprimée, n°5 ajoutée dans l'appli
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 1, "enabled": False})
    assert msg["success"], msg
    assert robot.rereads == 1
    assert robot.writes[-1].split(";") == ["1-0-20:09-1111111-1-0-3-3-0", "3-0-23:10-0000000-0-0-3-3-0", added]


async def test_schedule_deleted_in_the_app_is_not_found(hass, hass_ws_client):
    robot = _StaleRobot(REAL)
    robot.app(";".join(REAL.split(";")[1:]))  # n°2 supprimée dans l'appli
    msg = await _send(hass, hass_ws_client, robot, {"type": "dreame_control/robot_schedule/delete", "schedule_id": 2})
    assert msg["error"]["code"] == "not_found"
    assert robot.deleted == []


async def test_reread_failure_writes_nothing(hass, hass_ws_client):
    device = _device()
    device._request_properties.side_effect = RuntimeError("device_unavailable")
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/save", "task": _task()})
    assert not msg["success"]
    device.set_property.assert_not_called()


def test_empty_items_ignored_and_full_list_refused():
    """Séparateurs en trop : ignorés. 99 programmations : plus de place, refus explicite."""
    assert split_tasks("1-1-20:09-1111111-1-0-3-3-0;;") == [["1", "1", "20:09", "1111111", "1", "0", "3", "3", "0"]]
    full = ";".join(f"{i}-1-20:09-1111111-1-0-3-3-0" for i in range(1, robot_schedules.MAX_ID + 1))
    with pytest.raises(RobotError) as err:
        with_task(full, _task())
    assert err.value.code == "full"


async def test_upstream_memory_that_does_not_follow_is_refused(hass, hass_ws_client):
    """Mémoire amont restée sur la nouvelle valeur après qu'on lui a rendu la base : l'amont
    n'enverrait rien ; refus explicite plutôt qu'un succès sans écriture."""
    base = REAL.replace("1-1-20:09", "1-0-20:09")
    # Dernière liste écrite (récente) : la n°1 désactivée ; mémoire amont : encore activée.
    robot_schedules._remember(hass, "e1", base)
    device = _device(raw=REAL)
    msg = await _send(hass, hass_ws_client, device, {"type": "dreame_control/robot_schedule/toggle", "schedule_id": 1, "enabled": True})
    assert msg["error"]["code"] == "refused", msg
    # Seule la base a été rendue à l'amont ; la réactivation n'a jamais été prétendue faite.
    device.set_property.assert_called_once_with(DreameVacuumProperty.SCHEDULE, base)
