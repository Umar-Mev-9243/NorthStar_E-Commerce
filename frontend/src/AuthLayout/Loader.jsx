
function Loader() {
  return (
    <div
      className="min-h-screen bg-white flex items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <div className="relative size-14">
        {/* Soft outer pulse */}
        <div className="absolute inset-0 rounded-full border border-[#D7263D]/20 motion-safe:animate-ping" />

        {/* Main ring */}
        <div className="absolute inset-1 rounded-full border-2 border-[#D7263D]/10" />

        {/* Rotating cherry-red arc */}
        <div className="absolute inset-1 rounded-full border-2 border-transparent border-t-[#D7263D] border-r-[#D7263D] motion-safe:animate-spin" />

        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-2.5 rounded-full bg-[#D7263D] shadow-[0_0_14px_rgba(215,38,61,0.55)]" />
        </div>
      </div>
    </div>
  );
}

export default Loader;

