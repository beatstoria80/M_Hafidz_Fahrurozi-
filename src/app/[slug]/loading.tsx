export default function InvitationLoading() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center bg-[#050816] px-6 py-12">
      <div className="w-full animate-pulse space-y-5 rounded-3xl border border-white/15 bg-white/5 p-8 text-center">
        <div className="mx-auto h-5 w-28 rounded-full bg-white/15" />
        <div className="mx-auto h-9 w-3/4 rounded-xl bg-white/15" />
        <div className="mx-auto h-px w-20 bg-white/15" />
        <div className="mx-auto h-4 w-40 rounded bg-white/10" />
        <div className="mx-auto h-6 w-48 rounded bg-white/15" />
        <div className="mx-auto h-12 w-full rounded-full bg-amber-400/30" />
      </div>
    </main>
  );
}
