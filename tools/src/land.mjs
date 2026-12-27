// Turns the world map into a grid of land points for the dotted globe.
import fs from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";
const topo = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json", "utf8"));
const land = feature(topo, topo.objects.land), out = [], STEP = 1.1;
for (let lat = -84; lat <= 84; lat += STEP) {
  const step = STEP / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  for (let lon = -180; lon < 180; lon += step) if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 10), Math.round(lon * 10));
}
fs.writeFileSync("src/land.json", JSON.stringify(out));
console.log("land points", out.length / 2);
