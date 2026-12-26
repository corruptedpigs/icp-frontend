// The fire behind the top of each landing view: a video at night on wider
// screens, a still image otherwise (see .hero-bg in globals.css).
const HeroBackdrop = () => (
  <>
    <div className="hero-bg absolute inset-0 bg-cover bg-center" aria-hidden="true" />
    <video
      className="hero-video absolute inset-0 h-full w-full object-cover"
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
    >
      <source src="/images/homepage/hero/hero-fire.mp4" type="video/mp4" media="(min-width: 640px)" />
    </video>
    <div className="hero-shade absolute inset-0" aria-hidden="true" />
  </>
);

export default HeroBackdrop;
