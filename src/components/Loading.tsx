/** Shown while the shop looks up what is in the bag. */
const Loading = ({ failed }: { failed: boolean }) => (
  <p role="status" className="py-24 text-center text-mute">
    {failed ? "We can't reach the shop. Check your connection and reload the page." : "One moment…"}
  </p>
);

export default Loading;
