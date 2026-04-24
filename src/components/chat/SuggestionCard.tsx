import { ReactNode } from "react";

interface SuggestionCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  onClick?: () => void;
}

export default function SuggestionCard({ title, description, icon, onClick }: SuggestionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-2xl border border-slate-200/80 bg-white/90 p-4 text-left shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary/20">
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{title}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
    </button>
  );
}
