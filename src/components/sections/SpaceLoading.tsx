export function SpaceLoading() {
  return (
    <main
      className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center overflow-hidden bg-[#0a0823] bg-cover bg-center px-6 text-white"
      style={{ backgroundImage: "url('/images/space-bg.png')" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-black/25" />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-300/30 border-t-amber-300" />
        <p className="font-serif text-xs font-semibold tracking-[0.2em] uppercase text-amber-200/90">
          Memuat...
        </p>
      </div>
    </main>
  );
}
