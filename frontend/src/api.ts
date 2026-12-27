const cache = new Map<string, unknown>();

export async function fetchJson<T>(url: string, skipCache = false): Promise<T> {
  if (!skipCache && cache.has(url)) {
    return cache.get(url) as T;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${url}`);
  }
  const data = (await res.json()) as T;
  cache.set(url, data);
  return data;
}
