import type { SceneDef } from "../types";
import { BD_SCENES } from "../../bd/scenes";
import { teaStall } from "./teaStall";
import { courtyard } from "./courtyard";
import { ghat } from "./ghat";
import { bazaar } from "./bazaar";
import { flat } from "./flat";
import { rainyHome } from "./rainyHome";
import { street } from "./street";
import { lane } from "./lane";
import { ENV_SCENES } from "../../bd2/env";

export const SCENES: Record<string, SceneDef> = {
  ...BD_SCENES,
  ...ENV_SCENES,
  "tea-stall": teaStall,
  courtyard,
  ghat,
  bazaar,
  flat,
  "rainy-home": rainyHome,
  street,
  lane,
};

export const SCENE_LIST: SceneDef[] = Object.values(SCENES);
