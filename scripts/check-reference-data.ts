import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { districtLocations, districtsByDivision, campuses, publicEvents, upcomingPublicEvents, bangladeshDate, learningResources, campusPhotos } from "../src/data/bangladesh";

assert.equal(districtsByDivision.length, 8);
assert.equal(districtLocations.length, 64);
assert.equal(new Set(districtLocations).size, 64);
assert.equal(new Set(campuses.map(c => c.name)).size, campuses.length);
assert.equal(new Set(publicEvents.map(e => e.id)).size, publicEvents.length);
assert.equal(upcomingPublicEvents(new Date("2026-12-30T12:00:00Z")).length, 5);
assert.equal(upcomingPublicEvents(new Date("2027-02-07T00:00:00Z")).length, 0);
assert.equal(bangladeshDate(new Date("2027-01-10T18:01:00Z")), "2027-01-11");
for (const photo of campusPhotos) assert(existsSync("public" + photo.path), photo.path);
for (const item of publicEvents) assert(item.start <= item.end && item.officialLink.startsWith("https://"));
for (const item of learningResources) assert(item.url.startsWith("https://") && item.source.startsWith("https://"));
console.log("Reference consistency checks passed. These checks do not independently re-verify external sources.");
