// A small wrapper around fetch() for the admin screens.
// If the server says "401 not logged in" (for example the 8-hour login expired),
// we send the admin to the login page. Otherwise it returns { ok, status, data }.
export async function adminFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  if (response.status === 401) {
    // A full page load (not the Next.js router) on purpose: this helper is not a React
    // component, and we want to throw away everything from the expired session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/admin/login";
    return { ok: false, status: 401, data: null };
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // The reply had no JSON body: that's fine.
  }
  return { ok: response.ok, status: response.status, data };
}
