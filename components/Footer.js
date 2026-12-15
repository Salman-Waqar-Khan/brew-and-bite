export default function Footer() {
  return (
    <footer className="on-dark mt-16 border-t-4 border-sun bg-teal text-white/90">
      <div className="page-container grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-bold text-white">
            Brew <span className="text-sun">&amp;</span> Bite
          </p>
          <p className="mt-2 max-w-xs text-sm">
            Fresh coffee, tea, pastries and sandwiches. Order ahead and pick up when it&apos;s
            ready.
          </p>
        </div>

        <div>
          <p className="eyebrow">Opening hours</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li>Mon to Fri: 7:00 am to 6:00 pm</li>
            <li>Saturday: 8:00 am to 5:00 pm</li>
            <li>Sunday: 8:00 am to 2:00 pm</li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Pickup</p>
          <p className="mt-2 text-sm">
            24 Harbor Street
            <br />
            Order online, then collect it at the counter and pay when you arrive.
          </p>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="page-container flex flex-col items-center justify-between gap-1 py-4 text-xs text-white/70 sm:flex-row">
          <p>&copy; Brew &amp; Bite. All rights reserved.</p>
          <p>Sample caf&eacute;: online orders are not prepared.</p>
        </div>
      </div>
    </footer>
  );
}
