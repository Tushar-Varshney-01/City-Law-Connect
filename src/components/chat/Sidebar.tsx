import { Briefcase, FileText, Home, ShieldCheck } from "lucide-react";
import SuggestionCard from "./SuggestionCard";

interface SidebarProps {
  onSelectTopic: (topic: string) => void;
}

export default function Sidebar({ onSelectTopic }: SidebarProps) {
  return (
    <aside className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trusted by users</p>
        <p className="mt-2 text-2xl font-semibold text-slate-900">12,500+ legal queries resolved</p>
        <p className="mt-2 text-sm text-slate-600">
          CityLaw Connect combines AI reasoning with verified legal resources to deliver clear, reliable guidance.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-700">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-lg font-semibold text-primary">4.9/5</p>
            <p className="text-xs">Client satisfaction</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-lg font-semibold text-primary">24/7</p>
            <p className="text-xs">Legal triage</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg">
        <p className="text-sm font-semibold text-slate-900">Quick legal categories</p>
        <div className="mt-4 space-y-3">
          <SuggestionCard
            title="Employment disputes"
            description="Contracts, termination, workplace rights"
            icon={<Briefcase className="h-5 w-5" />}
            onClick={() => onSelectTopic("Employment Law")}
          />
          <SuggestionCard
            title="Property & tenancy"
            description="Rent, ownership, documentation"
            icon={<Home className="h-5 w-5" />}
            onClick={() => onSelectTopic("Property and Tenancy")}
          />
          <SuggestionCard
            title="Family matters"
            description="Divorce, custody, maintenance"
            icon={<ShieldCheck className="h-5 w-5" />}
            onClick={() => onSelectTopic("Family Law")}
          />
          <SuggestionCard
            title="Legal documents"
            description="Review notices and agreements"
            icon={<FileText className="h-5 w-5" />}
            onClick={() => onSelectTopic("Contract Review")}
          />
        </div>
      </div>
    </aside>
  );
}
