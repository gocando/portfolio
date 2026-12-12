/**
 * Cinematic backdrop on every page: deep navy, blue light, faint grid,
 * scanlines and a HUD frame with corner brackets and edge rulers.
 * Purely decorative and static (no animation cost).
 */
export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#03070d]" />
      <div className="absolute -right-[20%] -top-[30%] h-[90vh] w-[90vh] rounded-full bg-[radial-gradient(circle,rgba(14,116,144,0.28),transparent_65%)]" />
      <div className="absolute -left-[25%] bottom-[-40%] h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(circle,rgba(30,64,175,0.18),transparent_65%)]" />
      <div className="ops-grid absolute inset-0" />
      <div className="boot-scan absolute inset-0 opacity-70" />

      {/* HUD frame */}
      <div className="absolute inset-3 sm:inset-4 top-[60px] sm:top-16">
        {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
          <span key={c} className={`absolute h-6 w-6 border-cyan-300/30 ${c}`} />
        ))}
        <div className="ops-ruler-y absolute left-0 top-[15%] bottom-[15%] w-2 hidden md:block" />
        <div className="ops-ruler-y absolute right-0 top-[15%] bottom-[15%] w-2 hidden md:block" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55)_100%)]" />
    </div>
  );
}
