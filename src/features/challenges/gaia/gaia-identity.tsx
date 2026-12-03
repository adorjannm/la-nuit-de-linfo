import { TEMPERATURE_THRESHOLD_C } from './simulation';

/**
 * GAIA-46's identity card, as the Ctrl+Alt+Lab brief asks: its name, what it measures, where
 * it would be installed and why it matters for the museum's subject (The Planet gallery).
 * The device, the square and its responses are fictional; no real statistic is quoted.
 */
export function GaiaIdentity() {
  return (
    <section aria-labelledby="gaia-identity-title" className="border border-dashed border-line p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id="gaia-identity-title" className="font-serif text-2xl">
          The device
        </h2>
        <p className="rounded-[3px] border border-brass-deep px-2.5 py-1 text-sm font-semibold text-brass-deep">
          Fictional · from the 2046 collection
        </p>
      </div>
      <dl className="mt-6 grid gap-x-8 gap-y-4 md:grid-cols-[minmax(10rem,auto)_minmax(0,1fr)]">
        <dt className="font-semibold">Name</dt>
        <dd>
          GAIA-46, named after Gaia, the Earth in Greek myth, and the year 2046.
        </dd>
        <dt className="font-semibold">What it measures</dt>
        <dd>
          Air temperature (°C), relative humidity (%) and fine particles, PM2.5 (µg/m³). One
          reading every 15 minutes.
        </dd>
        <dt className="font-semibold">Where it would be installed</dt>
        <dd>
          On a lamp post in Museum Square, a busy square in a 2046 city, beside a bus stop and a
          main road: where people wait outside, in the afternoon sun and in rush-hour traffic.
        </dd>
        <dt className="font-semibold">Why it matters</dt>
        <dd>
          The Planet gallery asks how humanity should power itself by 2046: renewables, nuclear
          or a civilisation that wastes less. Those choices are felt in the street, in the air at
          rush hour and in the heat of a summer afternoon. GAIA-46 makes both visible hour by
          hour, and when the square reaches the illustrative {TEMPERATURE_THRESHOLD_C} °C
          threshold it raises an alert, so a city could send people to shade and cool spaces in
          time.
        </dd>
      </dl>
    </section>
  );
}
