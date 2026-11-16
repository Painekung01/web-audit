const defaultBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3070';

function buildUrl(baseUrl, path) {
  return `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

async function errorMessage(response) {
  try {
    const body = await response.json();
    return body.message || body.error || JSON.stringify(body);
  } catch {
    return response.statusText;
  }
}

/** Sends a request and returns its JSON body when present. */
export async function requestJson(path, options = {}) {
  const baseUrl = options.baseUrl || defaultBaseUrl;
  const response = await fetch(buildUrl(baseUrl, path), {
    method: options.method,
    body: options.body,
    signal: options.signal,
    headers: {
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await errorMessage(response);
    throw new Error(message || `Request failed (${response.status})`);
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return undefined;
  }

  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('application/json') ? response.json() : undefined;
}
