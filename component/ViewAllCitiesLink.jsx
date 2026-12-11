import Link from "next/link";
import { FiMapPin } from "react-icons/fi";

export default function ViewAllCitiesLink({ cityCount = 34, hotelCount = 438 }) {
  return (
    <div className="text-center">
      <Link
        href="/all-cities"
        className="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-emerald-700 text-white font-semibold text-sm sm:text-base px-6 py-3 shadow-sm transition"
      >
        <FiMapPin className="w-4 h-4 text-emerald-400" />
        <span>
          Browse All {cityCount} Cities &amp; {hotelCount} EV Hotels →
        </span>
      </Link>
    </div>
  );
}
