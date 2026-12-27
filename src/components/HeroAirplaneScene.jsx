import { MEDIA } from '../assets/media'

/**
 * Single cloud bank repeated side-by-side inside a 200%-width track
 * so CSS translate3d(-50%) creates a seamless infinite parallax loop.
 */
function CloudBank({ variant = 'mid' }) {
  if (variant === 'slow') {
    return (
      <div className="relative h-full w-1/2 shrink-0">
        <span className="te-cloud-puff-distant left-[4%] top-[12%] h-24 w-72" />
        <span className="te-cloud-puff-distant left-[28%] top-[24%] h-20 w-80" />
        <span className="te-cloud-puff-distant left-[56%] top-[10%] h-28 w-96" />
        <span className="te-cloud-puff-distant left-[80%] top-[26%] h-20 w-64" />
      </div>
    )
  }

  if (variant === 'fast') {
    return (
      <div className="relative h-full w-1/2 shrink-0">
        <span className="te-cloud-puff left-[-2%] bottom-[6%] h-28 w-80 opacity-85" />
        <span className="te-cloud-puff left-[12%] bottom-[12%] h-24 w-56 opacity-90" />
        <span className="te-cloud-puff left-[34%] bottom-[2%] h-32 w-96 opacity-80" />
        <span className="te-cloud-puff left-[60%] bottom-[10%] h-26 w-72 opacity-85" />
        <span className="te-cloud-puff left-[78%] bottom-[4%] h-32 w-88 opacity-90" />
      </div>
    )
  }

  return (
    <div className="relative h-full w-1/2 shrink-0">
      <span className="te-cloud-puff left-[6%] bottom-[22%] h-24 w-64 opacity-60" />
      <span className="te-cloud-puff left-[22%] bottom-[28%] h-20 w-52 opacity-50" />
      <span className="te-cloud-puff left-[44%] bottom-[20%] h-28 w-80 opacity-60" />
      <span className="te-cloud-puff left-[69%] bottom-[26%] h-24 w-64 opacity-55" />
      <span className="te-cloud-puff left-[87%] bottom-[20%] h-20 w-48 opacity-50" />
    </div>
  )
}

export function HeroAirplaneScene() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-[620px] sm:h-[600px] lg:h-[580px] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Sky Zenith Gradient & Subtle Sun Glow */}
      <div className="te-aviation-sky absolute inset-0" />

      {/* Atmospheric Light Rays from Upper Right */}
      <div
        className="absolute -top-24 -right-20 h-[420px] w-[520px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,248,225,0.75) 0%, rgba(147,208,255,0.28) 45%, transparent 72%)',
        }}
      />

      {/* Far Distant Cirrus Cloud Layer */}
      <div className="absolute inset-0 flex te-cloud-track-slow opacity-70">
        <CloudBank variant="slow" />
        <CloudBank variant="slow" />
      </div>

      {/* Mid Altitude Cumulus Cloud Layer */}
      <div className="absolute inset-0 flex te-cloud-track-mid opacity-85">
        <CloudBank variant="mid" />
        <CloudBank variant="mid" />
      </div>

      {/* Flying Commercial Passenger Airliner (Right -> Left) */}
      <div className="absolute inset-x-0 top-3 sm:top-5 md:top-7 lg:top-8 z-[2]">
        <div className="te-plane-flight inline-block">
          <div className="te-plane-bob relative">
            {/* Twin Engine Soft Contrails anchored behind jet engines */}
            <div className="te-contrail pointer-events-none absolute left-[52%] top-[68%] h-[3px] sm:h-[4px] w-48 sm:w-72 md:w-96 rounded-full" />
            <div className="te-contrail pointer-events-none absolute left-[34%] top-[73%] h-[2px] sm:h-[3px] w-44 sm:w-64 md:w-80 rounded-full opacity-55" />
            <img
              src={MEDIA.airplaneHero}
              alt=""
              className="relative z-[2] w-[210px] sm:w-[300px] md:w-[390px] lg:w-[460px] h-auto object-contain drop-shadow-[0_18px_28px_rgba(6,24,61,0.34)]"
              draggable="false"
            />
          </div>
        </div>
      </div>

      {/* Foreground Low Cloud Deck (Parallax Depth) */}
      <div className="absolute inset-0 z-[3] flex te-cloud-track-fast opacity-75">
        <CloudBank variant="fast" />
        <CloudBank variant="fast" />
      </div>

      {/* Contrast Scrim for Crisp Text & Smooth Blend into bg-slate-50 */}
      <div className="te-hero-readability absolute inset-0 z-[4]" />
    </div>
  )
}
