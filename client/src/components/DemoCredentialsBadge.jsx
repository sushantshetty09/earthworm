import { Link } from "react-router-dom";

const DEMO_PHONE = "9000000001";
const DEMO_PASSWORD = "testpass123";

// Sits in AuthShell's top-right slot. On Login it one-click signs the
// viewer in with the shared test account instead of making them type it;
// on Register it just points back to Login, since registering isn't the
// point when you're only here to look around.
export default function DemoCredentialsBadge({ onUse, loading }) {
  return (
    <div className="bg-white/95 backdrop-blur border border-gray-100 rounded-xl shadow-md px-3 py-2 flex items-center gap-3">
      <div className="leading-tight">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
          Demo account
        </p>
        <p className="text-xs text-gray-700 font-mono">
          {DEMO_PHONE} · {DEMO_PASSWORD}
        </p>
      </div>
      {onUse ? (
        <button
          type="button"
          onClick={() => onUse(DEMO_PHONE, DEMO_PASSWORD)}
          disabled={loading}
          className="shrink-0 text-xs font-medium text-white bg-brand-500 hover:bg-brand-600 disabled:opacity-60 rounded-lg px-2.5 py-1.5 transition-colors"
        >
          {loading ? "..." : "Try it →"}
        </button>
      ) : (
        <Link
          to="/login"
          className="shrink-0 text-xs font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-lg px-2.5 py-1.5 transition-colors"
        >
          Sign in →
        </Link>
      )}
    </div>
  );
}
