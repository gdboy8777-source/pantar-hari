import React from "react";
import { FishArt, VehicleArt } from "./catalog-world";
import { FISH_BY_ID, VEHICLE_BY_ID } from "./registry";

/** a stage item (fish / vehicle) resolved for one frame – plain data produced by perform.frameOf */
export interface StageView {
  key: string;
  item: "fish" | "vehicle";
  id: string;
  x: number;
  y: number; // floor y (depth sort key)
  s: number;
  rot: number;
  flip: boolean;
  /** animation clock: vehicles = distance travelled / wheel circumference (0 when parked); fish = frame while alive */
  phase: number;
  speed: number; // world units / frame (0 = stationary → no wheel spin, no bounce)
  held: boolean;
  yLift: number;
}
export const StageNode: React.FC<{ v: StageView }> = ({ v }) => {
  const fish = v.item === "fish" ? FISH_BY_ID[v.id] : null;
  const veh = v.item === "vehicle" ? VEHICLE_BY_ID[v.id] : null;
  const bounce = veh && v.speed > 0.2 ? Math.sin(v.phase * 2.3) * Math.min(2.5, v.speed * 0.4) : 0;
  return (
    <g transform={`translate(${v.x},${v.y - v.yLift + bounce}) rotate(${v.rot}) scale(${v.flip ? -v.s : v.s},${v.s})`}>
      {fish && <FishArt s={fish} f={v.phase} />}
      {veh && <VehicleArt v={veh} f={v.phase} />}
    </g>
  );
};
