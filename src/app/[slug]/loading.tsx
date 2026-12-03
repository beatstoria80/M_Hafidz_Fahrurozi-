export default function InvitationLoading() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-stone-100 px-6 py-12">
      <div className="w-full max-w-md animate-pulse space-y-5 rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto h-5 w-28 rounded-full bg-stone-200" />
        <div className="mx-auto h-9 w-3/4 rounded-xl bg-stone-200" />
        <div className="mx-auto h-px w-20 bg-stone-200" />
        <div className="mx-auto h-4 w-40 rounded bg-stone-200" />
        <div className="mx-auto h-6 w-48 rounded bg-stone-200" />
        <div className="mx-auto h-11 w-44 rounded-full bg-stone-300" />
      </div>
    </main>
  );
}
