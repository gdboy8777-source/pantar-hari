import { FISH, VEHICLES, CAMERA_PATTERNS, type FishSpec, type VehicleCfg, type CamPattern } from "./catalog-world";

/**
 * PRODUCTION-FACING REGISTRY for the expanded catalogues (54 fish · 144 vehicles · 120 camera patterns).
 * Story DSL (src/engine/types.ts Action):
 *   { t: "stage", item: "fish" | "vehicle", id, at, to?, dur, scale?, held?, fx?, wait? }   – placed/animated in the Episode renderer
 *   { t: "cam", id: "cam-<shot>-<framing>", who?, to? }                                  – camera pattern → real shot beat
 * Unknown IDs never crash the renderer: the timeline reports an ERROR issue and falls back to the first registered entry.
 */
export const FISH_BY_ID: Record<string, FishSpec> = Object.fromEntries(FISH.map((f) => [f.id, f]));
export const VEHICLE_BY_ID: Record<string, VehicleCfg> = Object.fromEntries(VEHICLES.map((v) => [v.id, v]));
export const CAM_BY_ID: Record<string, CamPattern> = Object.fromEntries(CAMERA_PATTERNS.map((c) => [c.id, c]));
export const FISH_IDS = FISH.map((f) => f.id);
export const VEHICLE_IDS = VEHICLES.map((v) => v.id);
export const CAM_IDS = CAMERA_PATTERNS.map((c) => c.id);
export const FALLBACK = { fish: FISH[0].id, vehicle: VEHICLES[0].id, cam: "cam-push-in-medium" };

export function validateRegistry(): string[] {
  const errs: string[] = [];
  for (const [name, ids] of [["fish", FISH_IDS], ["vehicle", VEHICLE_IDS], ["camera", CAM_IDS]] as const) if (new Set(ids).size !== ids.length) errs.push(`${name}: duplicate ids`);
  if (!CAM_BY_ID[FALLBACK.cam]) FALLBACK.cam = CAM_IDS[0];
  return errs;
}
