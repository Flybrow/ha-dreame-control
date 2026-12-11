// Programmations enregistrées dans le robot : jours, codes, lecture de l'attribut, envoi.

import { describe, expect, it, vi } from "vitest";
import type { DeviceInfo } from "../src/api";
import type { HassEntity, HomeAssistant } from "../src/ha-types";
import { daysFromRobot, daysToRobot, deleteRobotTask, nextRobotRun, robotTasks, saveRobotTask, suctionCode, toggleRobotTask, waterCode } from "../src/views/robot-schedules";

/** Attribut réel d'un D10 Plus (samedi 10:30 Cuisine + Séjour, tous les jours 20:09, une fois 23:10 désactivée). */
const REAL = [
  { id: 2, enabled: true, invalid: false, time: "10:30", repeats: "0000001", once: false, map_id: "3", suction_level: 3, water_volume: 3, options: ["1", "2"] },
  { id: 1, enabled: true, invalid: false, time: "20:09", repeats: "1111111", once: false, map_id: "0", suction_level: 3, water_volume: 3, options: null },
  { id: 3, enabled: false, invalid: false, time: "23:10", repeats: "0000000", once: true, map_id: "0", suction_level: 3, water_volume: 3, options: null },
];
const vacuum = (schedule: unknown) => ({ entity_id: "vacuum.r", state: "docked", attributes: { schedule } }) as unknown as HassEntity;

describe("jours du robot (dimanche → samedi) ↔ jours de l'interface (lundi = 0)", () => {
  it("le dernier chiffre est le samedi (vérifié dans l'appli Dreame)", () => {
    expect(daysFromRobot("0000001")).toEqual([5]);
    expect(daysFromRobot("1000000")).toEqual([6]);
    expect(daysFromRobot("0111110")).toEqual([0, 1, 2, 3, 4]);
    // Valeur raccourcie (zéros de tête retirés) : comme l'amont, complétée à gauche.
    expect(daysFromRobot("1")).toEqual([5]);
  });

  it("aller-retour", () => {
    expect(daysToRobot([5])).toBe("0000001");
    expect(daysToRobot([0, 1, 2, 3, 4])).toBe("0111110");
    expect(daysToRobot([0, 1, 2, 3, 4, 5, 6])).toBe("1111111");
    for (const code of ["0000001", "1000000", "0101010", "1111111"]) expect(daysToRobot(daysFromRobot(code))).toBe(code);
  });
});

describe("lecture de l'attribut schedule", () => {
  it("valeur réelle : triée par heure, pièces et carte lues", () => {
    const tasks = robotTasks(vacuum(REAL))!;
    expect(tasks.map((t) => t.time)).toEqual(["10:30", "20:09", "23:10"]);
    expect(tasks[0]).toMatchObject({ id: 2, days: [5], once: false, mapId: 3, rooms: [1, 2], suction: 3, water: 3, enabled: true });
    expect(tasks[1]).toMatchObject({ id: 1, days: [0, 1, 2, 3, 4, 5, 6], rooms: [], mapId: 0 });
    expect(tasks[2]).toMatchObject({ id: 3, once: true, days: [], enabled: false });
  });

  it("modèle sans programmations : undefined ; tâche illisible ignorée", () => {
    expect(robotTasks(vacuum(undefined))).toBeUndefined();
    expect(robotTasks(undefined)).toBeUndefined();
    expect(robotTasks(vacuum([{ id: 0, time: "10:00" }, { id: 4, time: "25:00" }, null]))).toEqual([]);
  });
});

describe("codes d'aspiration et d'eau", () => {
  it("état de l'entité → code du robot", () => {
    expect(suctionCode("quiet")).toBe(0);
    expect(suctionCode("turbo")).toBe(3);
    expect(suctionCode("unavailable")).toBe(1);
    expect(waterCode("low")).toBe(1);
    expect(waterCode("High")).toBe(3);
    expect(waterCode(undefined)).toBe(2);
  });
});

describe("envoi au serveur", () => {
  const device = { entry_id: "e1" } as DeviceInfo;

  it("pièces : carte gardée ; complet : carte 0 ; nouvelle : pas d'identifiant", async () => {
    const callWS = vi.fn(async () => ({ id: 4 }));
    const hass = { callWS } as unknown as HomeAssistant;
    const [rooms] = robotTasks(vacuum(REAL))!;
    await saveRobotTask(hass, device, { ...rooms, enabled: false });
    expect(callWS).toHaveBeenLastCalledWith({
      type: "dreame_control/robot_schedule/save",
      entry_id: "e1",
      task: { id: 2, enabled: false, time: "10:30", days: "0000001", once: false, map_id: 3, suction: 3, water: 3, rooms: [1, 2] },
    });
    await saveRobotTask(hass, device, { ...rooms, id: undefined, rooms: [] });
    expect((callWS.mock.lastCall as unknown as [Record<string, Record<string, unknown>>])[0].task).toEqual({
      enabled: true,
      time: "10:30",
      days: "0000001",
      once: false,
      map_id: 0,
      suction: 3,
      water: 3,
      rooms: [],
    });
    await toggleRobotTask(hass, device, 3, true);
    expect(callWS).toHaveBeenLastCalledWith({ type: "dreame_control/robot_schedule/toggle", entry_id: "e1", schedule_id: 3, enabled: true });
    await deleteRobotTask(hass, device, 3);
    expect(callWS).toHaveBeenLastCalledWith({ type: "dreame_control/robot_schedule/delete", entry_id: "e1", schedule_id: 3 });
  });
});

describe("prochain départ d'une programmation du robot (agenda)", () => {
  // Vendredi 11 décembre 2026, 12:00 à Paris.
  const from = new Date("2026-12-11T11:00:00Z");
  const [saturday, daily, once] = robotTasks(vacuum(REAL))!;

  it("jours du robot, heure dans son fuseau", () => {
    expect(nextRobotRun(saturday, 3, from, "Europe/Paris")?.toISOString()).toBe("2026-12-12T09:30:00.000Z");
    expect(nextRobotRun(daily, 3, from, "Europe/Paris")?.toISOString()).toBe("2026-12-11T19:09:00.000Z");
    expect(nextRobotRun(daily, 3, from, "Asia/Tokyo")?.toISOString()).toBe("2026-12-11T11:09:00.000Z");
  });

  it("désactivée, invalide ou pièces d'une autre carte : ne partira pas", () => {
    expect(nextRobotRun(once, 3, from, "Europe/Paris")).toBeUndefined();
    expect(nextRobotRun({ ...daily, invalid: true }, 3, from, "Europe/Paris")).toBeUndefined();
    expect(nextRobotRun(saturday, 4, from, "Europe/Paris")).toBeUndefined();
    // Nettoyage complet (carte 0) : sur l'étage du moment.
    expect(nextRobotRun(daily, 4, from, "Europe/Paris")).toBeDefined();
  });

  it("une seule fois : prochaine heure dite, quel que soit le jour", () => {
    expect(nextRobotRun({ ...once, enabled: true }, 3, from, "Europe/Paris")?.toISOString()).toBe("2026-12-11T22:10:00.000Z");
  });
});
