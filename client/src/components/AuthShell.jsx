import FarmSlideshow from "./FarmSlideshow";

// Shared shell for Login/Register: one bounded rounded card (not a
// full-bleed split screen) with the form on the left and the slideshow
// filling the right side. `topRight` is an absolutely-positioned slot
// over the card's top-right corner — used for the demo-credentials badge
// on Login, or omitted on Register.
export default function AuthShell({ children, topRight }) {
  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4 py-10 overflow-hidden">
      {/* Soft decorative blobs behind the card */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 bg-brand-300/30 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 w-96 h-96 bg-emerald-300/30 rounded-full blur-3xl" />

      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-emerald-900/10 overflow-hidden flex flex-col md:flex-row md:min-h-[560px] md:max-h-[85vh]">
        {topRight && (
          <div className="absolute top-4 right-4 z-10">{topRight}</div>
        )}

        {/* Left — form. Extra top padding on mobile only, where the
            absolutely-positioned topRight badge sits above this panel
            instead of over the (hidden) image panel. */}
        <div className={`w-full md:w-[440px] shrink-0 overflow-y-auto px-8 py-10 sm:px-10 ${topRight ? 'pt-24 md:pt-10' : ''}`}>
          <div className="w-full max-w-sm mx-auto">{children}</div>
        </div>

        {/* Right — slideshow, hidden on mobile */}
        <div className="hidden md:block flex-1 relative">
          <FarmSlideshow />
        </div>
      </div>
    </div>
  );
}
