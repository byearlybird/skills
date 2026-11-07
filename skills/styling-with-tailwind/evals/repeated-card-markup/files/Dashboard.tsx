export function Dashboard({ revenue, users, churn }: { revenue: string; users: string; churn: string }) {
  return (
    <main className="grid grid-cols-3 gap-4 p-6">
      <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Revenue</span>
        <span className="text-2xl font-semibold text-slate-900">{revenue}</span>
      </div>
      <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Users</span>
        <span className="text-2xl font-semibold text-slate-900">{users}</span>
      </div>
      <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Churn</span>
        <span className="text-2xl font-semibold text-slate-900">{churn}</span>
      </div>
    </main>
  );
}
