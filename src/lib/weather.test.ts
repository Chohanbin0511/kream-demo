import assert from "node:assert/strict";
import test from "node:test";
import { kindFromWmo, kindFromWttr, parseOpenMeteo, parseWttr, weatherLabel } from "./weather.ts";

test("weather codes map to Korean labels", () => {
  assert.equal(kindFromWmo(0), "clear");
  assert.equal(kindFromWmo(63), "rain");
  assert.equal(kindFromWmo(73), "snow");
  assert.equal(kindFromWmo(95), "storm");
  assert.equal(kindFromWttr(113), "clear");
  assert.equal(kindFromWttr(332), "snow");
  assert.equal(weatherLabel("snow"), "눈");
});

test("open-meteo and wttr payloads become the same weather shape", () => {
  const openMeteo = parseOpenMeteo({
    current: { temperature_2m: 2.4, weather_code: 73 },
    daily: { weather_code: [73], temperature_2m_max: [2], temperature_2m_min: [-8] },
  });
  assert.deepEqual(openMeteo, {
    kind: "snow",
    label: "눈",
    tempC: 2.4,
    tempMaxC: 2,
    tempMinC: -8,
    source: "open-meteo",
  });

  const wttr = parseWttr({
    current_condition: [{ temp_C: "2", weatherCode: "332" }],
    weather: [{ maxtempC: "2", mintempC: "-8" }],
  });
  assert.deepEqual(wttr, {
    kind: "snow",
    label: "눈",
    tempC: 2,
    tempMaxC: 2,
    tempMinC: -8,
    source: "wttr",
  });
  assert.equal(parseOpenMeteo({ error: true }), null);
  assert.equal(parseWttr({}), null);
});
