# Ctrl+Alt+Lab — GAIA-46, a simulated city sensor

## Jury: two minutes

1. Open `/?demo=1&at=planet:item-0` (the 3D tour, Planet room). GAIA-46 is the wall-mounted unit on the left wall; click it (or select it with the keyboard) to open its panel.
2. Read the identity, watch the temperature, humidity and PM2.5 update by themselves and the live chart with the 35 °C threshold.
3. Press **Simulate a Threshold Breach**: the alert appears at once, and in the room the LED turns red, a warning ring pulses and a wall strip lights red. **Reset to normal** returns it.
4. The device's own page: `/challenges/gaia-46/` shows the same simulated sensor full-page, with its breach button.

All data is simulated and labelled as such.

[Official brief](https://www.nuitdelinfo.com/defis/01a21de8-b424-7777-ba0f-f255a4769b1a): give life to an imaginary connected object, as a digital twin inside the team's site.

**Where:**
- In the museum: The Planet gallery (`/museum/planet/`). The **Street sensor GAIA-46** card sits below the decision chamber and leads to the sensor with **Watch the live sensor**.
- Direct: `/challenges/gaia-46/` (`ROUTES.gaia46`). It is a static page: no account, and it works offline once loaded.

**Code:** `src/features/challenges/gaia/`:
- `simulation.ts`: pure logic (seeded model, daily cycle, bounds, history, threshold)
- `gaia-monitor.tsx`: the live UI
- `gaia-identity.tsx`: the identity card
- `sensor-entry.tsx` and `planet-entry.ts`: the card in The Planet
- `simulation.test.ts`: unit tests

## Identity

| | GAIA-46 |
|---|---|
| **Name** | GAIA-46. It is named after Gaia, the Earth in Greek myth, and after the year 2046. |
| **What it measures** | Air temperature (°C), relative humidity (%) and fine particles PM2.5 (µg/m³), one reading every 15 minutes. |
| **Where it would be installed** | On a lamp post in Museum Square, a busy square in a 2046 city, next to a bus stop and a main road. People wait there outside, in the afternoon sun and in rush-hour traffic. |
| **Why it matters for the national subject** | Our national project is MUSEUM 2046, and GAIA-46 lives in its Planet gallery. That gallery asks how humanity should power itself by 2046: a renewable transition, a nuclear renaissance or an energy-efficient civilisation. People feel those choices in the street, in the air at rush hour and in the heat of a summer afternoon. GAIA-46 shows both, hour by hour. When the square reaches the illustrative 35 °C threshold, it raises an alert, so a city could send people to shade and cool spaces in time. |

The device, the square, the city and the automatic response are all fictional. The page quotes no real-world statistic.

## Data model (simulated)

**Time scale.**
- A reading arrives every **1.5 s** of real time and stands for **15 simulated minutes**.
- A simulated day is 96 readings, so it lasts **2 min 24 s**.
- The charts and the full history keep the latest **60 readings**, 15 simulated minutes apart.
- The simulated clock starts at **06:00**. The page shows it in the **Simulated time** tile, in the tables and under the charts.

**Expected level + random deviation.** Each quantity has an expected level for the time of day. A seeded, bounded, mean-reverting random deviation is added on top: mulberry32, seed 46, so the same seed always gives the same sequence. Each reading keeps (1 − pull) of the previous deviation, adds uniform noise, and is clamped to hard bounds.

| Quantity | Expected level (normal mode) | Noise / pull → deviation | Hard bounds |
|---|---|---|---|
| Temperature (°C) | Daily cosine 24 ± 5: warmest at 15:00 (29), coolest at 03:00 (19) | ±0.4 / 0.2 → within ±2 | 15–33. In practice 17–31, so the threshold is never reached |
| Relative humidity (%) | 60 − 3 × (temperature − 24): it falls as the simulated air warms | ±1.5 / 0.3 → within ±5 | 25–95 |
| PM2.5 (µg/m³) | Background 8, with rush-hour peaks of +18 around 08:00 and +12 around 18:30 | ±1.2 / 0.25 → within ±4.8 | 2–60 |

**Exceedance test.** The test is the `heatwave` mode in the code.
- Temperature: 38.5 ± 2, clamped to 36–41, so every reading is above 35 °C.
- Humidity: follows that temperature, 30 % at 38.5 °C and 3 points less for each extra °C.
- Particles keep their normal pattern.

**Why it is credible.** The brief says random numbers jumping around are not enough. Here:
- Values change gradually. Over 2,000 readings, the tests cap the largest change between two readings at 1.5 °C, 8 humidity points and 6 µg/m³.
- Values carry noise and follow a daily cycle.
- Fine particles peak at rush hours.
- Humidity mirrors temperature: in the tests, their correlation is below −0.9.

The **35 °C threshold is illustrative** for this demo and is **not health guidance**. The badge, the identity card, the status box, the chart caption and the closing note all say that the data is simulated. No real measurement is read, imitated or stored, and nothing is sent anywhere.

## Threshold reaction

When a reading reaches 35 °C:
- The status box becomes **⚠ Alert since HH:MM** (simulated time), in words and colour, not colour alone.
- The status box describes a **simulated automatic response**: the bus-stop display points people to shade and cool indoor space, and the square is flagged as a heat hotspot on the city's map.
- The latest point on the temperature chart turns red.
- The Status column says "Above threshold". Once the alert has left the latest 10 rows, the **Full history** still lists it.
- Screen readers hear one polite announcement for each crossing, never one per tick.

The button **« Simuler un dépassement »** is the one the brief requires. Its label is in French and marked `lang="fr"`. An English hint is attached with `aria-describedby`: "Simulate an exceedance: the next reading goes above 35 °C at once."
- The click generates the next reading immediately, without waiting for the timer, even while readings are paused.
- **Reset to normal** brings the next reading back below the threshold.
- The button that is not available uses `aria-disabled`, not `disabled`, so it keeps keyboard focus.

## Scoring grid → where to look

| Criterion (points) | Evidence |
|---|---|
| Relevance to the national subject (5) | The identity card on the page. The card inside The Planet gallery. "Why it matters" ties the sensor to the gallery's energy question and to 2046 cities. |
| Credibility of the simulated data (4) | The daily cycle, humidity that mirrors temperature, rush-hour PM2.5 and bounded noise. See the data model above and the unit tests. |
| Live display and readability (4) | Live values with units and the simulated time. Three small charts share one time axis, with no dual axis. The axis names its ends **Oldest reading** and **Latest reading**. As text, a table of the latest 10 readings and an expandable **Full history** of every reading the charts show. Pause. The charts measure their container, so labels keep their size on a phone. |
| Threshold reaction (4) | The alert box with its start time, the simulated automatic response, the red latest point, the table status (kept in the full history), the live region, and « Simuler un dépassement ». |
| Originality, interaction and finish (3) | The Planet card and the sensor page link to each other. The identity card. Controls keep keyboard focus. Determinism and tests. |

## Demo steps for the jury

1. Open The Planet gallery (`/museum/planet/`). Scroll below the decision chamber to **Street sensor GAIA-46** and select **Watch the live sensor**. You can also open `/challenges/gaia-46/` directly.
2. Read **The device**: its name, what it measures, where it would be installed and why it matters.
3. Watch the readings. The clock starts at 06:00 and moves 15 simulated minutes per reading:
   - within about 15 seconds, PM2.5 rises for the morning rush hour, which peaks around 08:00;
   - the temperature climbs towards mid-afternoon while humidity falls;
   - a whole simulated day takes 2 min 24 s.
4. Press **« Simuler un dépassement »**. The next reading appears at once, above 35 °C:
   - the status box turns into **Alert since HH:MM** and describes the simulated automatic response;
   - the latest point on the chart turns red;
   - the table says "Above threshold".
5. Press **Reset to normal**. The next reading is back below the threshold and the status returns to *Normal*.
6. Wait for about 11 more readings (about 17 seconds). The alert leaves the table of the latest 10 readings. Open **Full history** below it: the alert is still listed as "Above threshold".
7. Press **Pause readings**: updates stop, but the trigger still acts at once. **Resume readings** continues.
8. Switch to another browser tab and come back. No readings were generated while the page was hidden, and the simulated clock waited.
9. Select **Back to the sensor in The Planet**. You return to the card, and keyboard focus is on it.

## Implementation notes

- The UI keeps a single `setInterval`. It starts only when `document.visibilityState === 'visible'`, stops on `visibilitychange` and on pause, and is **always cleared when the component unmounts**.
- The next reading is computed outside the React state updater. That way the seeded generator advances exactly once per reading, even when React re-runs updaters in development.
- Timestamps come from the simulated clock: 15 minutes apart and strictly increasing, so table rows stay unique. The shared `SensorReading` type from `@/domain/types` is unchanged. Its `timestamp` holds simulated epoch milliseconds, read as UTC, so every visitor sees the same clock.
- The charts are plain SVG, so no chart library is added. A `ResizeObserver` sets the viewBox to the container width, so one unit equals one CSS pixel. It is disconnected on unmount.
- The Pause button changes its label (**Pause readings** / **Resume readings**). It has no `aria-pressed`, because a toggle button's label must not change.
- The time axis names its ends by reading, never by elapsed time: pauses and manual triggers change how much real time the history spans. **Latest reading** sits at the right end. **Oldest reading** sits under the first point of the line, and appears once both labels fit, so it never marks an empty part of the axis.
- The latest-readings table and the full history are one `ReadingsTable` component, so their columns match. The full history is a native `<details>` element, so the browser provides the keyboard behavior and the expanded state.

## Tests

`npm run test` (`simulation.test.ts`) covers:
- determinism: the same seed gives the same sequence, a different seed gives a different one;
- bounds: 2,000 steps with several seeds stay inside every range. Normal temperatures stay within 17–31 °C and never cross the threshold;
- trigger and reset: the trigger exceeds the threshold on the next reading and stays above it. Reset is back below it on the next reading, from any of the 96 times of day;
- the time scale: 15 minutes per reading, 96 readings per day, 2 min 24 s per day, and a history of 60 readings. The clock starts at 06:00, uses the `HH:MM` format and wraps at midnight;
- the daily cycle: warmest mid-afternoon, coolest before dawn, more than 8 °C apart on average;
- gradual change: no jump larger than 1.5 °C, 8 humidity points or 6 µg/m³ between two readings;
- humidity mirrors temperature: correlation below −0.9, and afternoons more than 20 points drier than nights;
- PM2.5 rush hours: the morning and evening means are well above the night, and every day's highest reading falls in a rush-hour window;
- history: capped at 60, keeping the newest readings, without mutating the old array;
- threshold: 34.9 is normal, 35.0 is an alert and NaN is not an alert. Only crossings are reported, and the current alert is dated from its first reading.

`src/tests/e2e/gaia.spec.ts` runs against the static export:
- the identity card;
- « Simuler un dépassement » while paused: an immediate alert, 15 simulated minutes later, with its start time and response;
- reset;
- keyboard activation that keeps focus;
- resume;
- the full history, on Playwright's fake clock: an alert, a reset and 11 more readings. The alert has left the latest 10 rows but is still in the full history, which starts collapsed and opens from the keyboard;
- the chart ends: **Oldest reading** and **Latest reading** once the history is full, and no elapsed-time label;
- The Planet → sensor → back, with focus returning to the card.

The smoke suite requests `ROUTES.gaia46` directly.

## In-tour demo script (3D museum, `/`)

GAIA-46 also lives inside the tour as a digital twin: a wall-mounted unit on the Planet room's
left wall, between the two bays.

1. Walk into the Planet room (or use `?at=planet:<waypoint>`). Look at the left wall: the unit's LED ring
   breathes in the room's moss-green accent. The device ticks only while the Planet room is
   mounted or its panel is open, and only while the tab is visible.
2. Click the unit. The **GAIA-46** panel opens:
   identity (what it measures, where it is installed, why the museum needs it), live temperature,
   humidity and PM2.5 with units, a live temperature chart with the 35 °C threshold, and a table
   of the latest readings as the text alternative. The panel states that the data is simulated.
3. Press **Simulate a Threshold Breach**. At once the panel shows the alert (announced once via
   `aria-live`), and in the room the LED turns alarm red, a warning ring pulses around the unit and
   a strip on the wall beside it lights red.
4. Press **Reset to normal**: panel and room return to the normal state.

Preview without the tour: `/lab/device` shows the unit on a dark wall next to the live panel.
Code: `src/features/tour/device/**`, `src/features/tour/extras/devices.tsx`,
`src/features/tour/hud/device-overlay.tsx`. The simulation maths are reused from
`src/features/challenges/gaia/simulation.ts`, not forked.
