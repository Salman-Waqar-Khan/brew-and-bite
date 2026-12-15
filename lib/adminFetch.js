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

// Uploads one photo (a Blob) to the server. Same result shape as adminFetch.
// We don't use adminFetch here because uploads must NOT send a JSON Content-Type:
// the browser sets the right one (with the multipart boundary) for FormData.
export async function adminUploadImage(blob) {
  const formData = new FormData();
  formData.append("file", blob, "photo.jpg");

  const response = await fetch("/api/admin/uploads", { method: "POST", body: formData });

  if (response.status === 401) {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/admin/login";
    return { ok: false, status: 401, data: null };
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // no JSON body: fine
  }
  return { ok: response.ok, status: response.status, data };
}
