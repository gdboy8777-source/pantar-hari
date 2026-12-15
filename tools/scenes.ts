import { SCENES } from "../src/engine/scenes";
const ids = Object.keys(SCENES).filter((k) => !k.startsWith("env:"));
console.log(ids.join(" | "));
for (const k of ["env:rural-kitchen:1", "env:char-settlement:1", "env:flat-interior:1", "env:village-room:1", "env:mud-house-yard:1", "env:bus-terminal:1"]) { const s = SCENES[k]; console.log(k, s?.name, s?.time, s?.spots.map((p) => p.id + ":" + p.kind + "@" + p.x).join(" "), Object.keys(s?.entrances ?? {}).join(","), Object.keys(s?.points ?? {}).join(",")); }
