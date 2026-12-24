// Halaman sesi: detail, rencana fueling, pilihan geser, dan usulan yang menunggu (arsitektur § 8.2, FR-PRG-05).
import { withUser } from "../db";
import { readSessionFueling } from "../fueling";
import { type ForecastOptions, loadUserForecast, readRideStart, SCREEN_TIMEOUT_MS, viewWeather } from "../weather";
import { readZones, selectSessions, toSessionView } from "../program/session-view";
import { isChangeable, moveOptions, readContext } from "./context";
import { SessionNotFoundError } from "./errors";
import { readPendingCard } from "./replace";
import { readWeatherCard } from "./weather-card";

export async function loadSession(userId: string, sessionId: string, now = new Date(), options: ForecastOptions = {}) {
  const forecast = await loadUserForecast(userId, { timeoutMs: SCREEN_TIMEOUT_MS, ...options, now });
  return withUser(userId, async (trx) => {
    const { locked_reason: locked } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
    if (locked) throw new SessionNotFoundError(); // BR-PRG-12: sesi tidak ditampilkan sebagai tugas
    const context = await readContext(trx, sessionId, now);
    const zones = await readZones(trx, context.today);
    const session = toSessionView(await selectSessions(trx).where("id", "=", sessionId).executeTakeFirstOrThrow(), zones);
    const canChange = isChangeable(context);
    const isRide = session.kind !== "istirahat";
    const { timezone } = await trx.selectFrom("athlete").select("timezone").executeTakeFirstOrThrow();
    const startMin = await readRideStart(trx, session.rideTime);
    const weather = isRide ? await viewWeather(forecast, { date: session.date, startMin, durationMin: session.durationMin, timezone }, now) : null;
    return {
      session, hrEstimated: zones.estimated,
      fueling: isRide ? await readSessionFueling(trx, { ...session, startMin, heatIndexC: weather?.available ? weather.heatIndexC : null }) : null,
      weather,
      canChange,
      moveOptions: canChange ? moveOptions(context) : [],
      weatherCard: canChange ? await readWeatherCard(trx, [sessionId], now) : null,
      card: canChange ? await readPendingCard(trx, sessionId, now) : null,
    };
  });
}
