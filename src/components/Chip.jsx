import { NAVY } from "../lib/constants";

export default function Chip({ children, onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
        active ? "text-white" : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"
      }`}
      style={active ? { background: NAVY, borderColor: NAVY } : {}}
    >
      {children}
    </button>
  );
}
