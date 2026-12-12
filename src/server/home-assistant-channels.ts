type HomeAssistantRefresh = "refreshed" | "unconfigured" | "failed"

/** Ask Home Assistant's remote_scripts importer to fetch and reload the current feed. */
export async function refreshHomeAssistantChannels(
  url = process.env.HA_CHANNELS_REFRESH_URL,
  request = fetch,
): Promise<HomeAssistantRefresh> {
  if (!url?.trim()) return "unconfigured"

  try {
    const response = await request(url, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(45_000),
    })
    if (!response.ok) return "failed"

    // Home Assistant can return an empty HTTP 200 for unregistered webhooks.
    const result = await response.json()
    return result?.success === true ? "refreshed" : "failed"
  } catch {
    // The URL contains a secret. Do not include fetch errors in browser responses.
    return "failed"
  }
}
