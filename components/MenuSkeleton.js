// Soft mint placeholder cards shown while the menu is loading.
export default function MenuSkeleton() {
  return (
    <ul
      className="grid gap-4 sm:grid-cols-2"
      aria-hidden="true" // screen readers hear the "Loading menu" message instead
    >
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <li key={n} className="card flex animate-pulse gap-4 p-4">
          <div className="h-24 w-24 shrink-0 rounded-xl bg-wash" />
          <div className="flex-1 space-y-3 pt-1">
            <div className="h-5 w-2/3 rounded bg-wash" />
            <div className="h-3.5 w-full rounded bg-wash" />
            <div className="h-3.5 w-1/2 rounded bg-wash" />
          </div>
        </li>
      ))}
    </ul>
  );
}
