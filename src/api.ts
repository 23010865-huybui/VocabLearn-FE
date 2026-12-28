let refresh: Promise<Response> | undefined;
export async function apiFetch(path: string, options: RequestInit = {}) {
  const response = await fetch(path, options);
  if (response.status !== 401) return response;
  const renewed = await (refresh ??= fetch("/api/auth/refresh", {
    method: "POST",
  }).finally(() => {
    refresh = undefined;
  }));
  if (!renewed.ok) return response;
  return fetch(path, options);
}
