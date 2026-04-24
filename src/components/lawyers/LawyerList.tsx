import LawyerCard, { LawyerCardData } from "./LawyerCard";

interface LawyerListProps {
  lawyers: LawyerCardData[];
  loading?: boolean;
  emptyMessage?: string;
}

export default function LawyerList({ lawyers, loading, emptyMessage }: LawyerListProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-sm animate-pulse">
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-1/3 rounded bg-slate-200" />
            <div className="mt-4 flex gap-2">
              <div className="h-6 w-20 rounded-full bg-slate-200" />
              <div className="h-6 w-16 rounded-full bg-slate-200" />
            </div>
            <div className="mt-5 h-8 w-24 rounded-xl bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }

  if (!lawyers.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 p-6 text-center text-sm text-slate-500">
        {emptyMessage || "No lawyers found in your area yet."}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {lawyers.map((lawyer) => (
        <LawyerCard key={lawyer.id} lawyer={lawyer} />
      ))}
    </div>
  );
}
