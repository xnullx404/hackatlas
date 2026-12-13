export default function IntelligenceLoading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6"
      aria-busy="true"
      aria-label="Loading HackAtlas Intelligence"
    >
      <div className="skeleton h-4 w-56" />
      <div className="skeleton mt-3 h-12 w-96 max-w-full" />
      <div className="skeleton mt-4 h-4 w-full max-w-2xl" />
      <div className="skeleton mt-2 h-4 w-full max-w-xl" />

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="skeleton h-96 rounded-3xl lg:col-span-2" />
        <div className="skeleton h-96 rounded-3xl" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="skeleton h-80 rounded-3xl" />
        <div className="skeleton h-80 rounded-3xl" />
      </div>
    </div>
  );
}
