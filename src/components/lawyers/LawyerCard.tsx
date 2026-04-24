import { Briefcase, MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";

export interface LawyerCardData {
  id: string;
  name: string;
  city: string;
  specialization: string[];
  rating: number;
  experience: number;
  feePerHour?: number;
  availableNow?: boolean;
  distanceKm?: number;
}

interface LawyerCardProps {
  lawyer: LawyerCardData;
}

export default function LawyerCard({ lawyer }: LawyerCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-slate-900">{lawyer.name}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {lawyer.city}
            </span>
            <span className="flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5" />
              {lawyer.experience}+ yrs
            </span>
          </div>
        </div>
        {lawyer.availableNow && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
            Available Now
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {lawyer.specialization.slice(0, 3).map((spec) => (
          <span
            key={spec}
            className="rounded-full border border-primary/10 bg-primary/5 px-3 py-1 text-[11px] font-medium text-primary"
          >
            {spec}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Star className="h-4 w-4 text-amber-500" />
          <span className="font-semibold text-slate-800">{lawyer.rating.toFixed(1)}</span>
          {lawyer.distanceKm !== undefined && (
            <span className="text-xs text-slate-500">{lawyer.distanceKm.toFixed(1)} km</span>
          )}
        </div>
        <Link
          to={`/book/${lawyer.id}`}
          state={{ lawyer }}
          className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-primary/30 transition hover:bg-primary-dark"
        >
          Connect
        </Link>
      </div>
    </div>
  );
}
