// The night scene shared by the sections below the hero: the furnace behind the
// carousel, the lava behind the good deed and the hoofprints at the end of the
// burn section. See .story in globals.css.
const StoryBackdrop = () => (
  <div className="story-backdrop" aria-hidden="true">
    <div className="story-fill" />
    <div className="story-part story-furnace" />
    <div className="story-part story-lava" />
    <div className="story-part story-lava story-lava-next" />
    <div className="story-part story-lava-coinks" />
    <div className="story-part story-prints" />
  </div>
);

export default StoryBackdrop;
