import { describe, expect, it, vi } from "vitest"
import { refreshHomeAssistantChannels } from "./home-assistant-channels"

const url = "http://home-assistant.example/api/webhook/test"

describe("refreshHomeAssistantChannels", () => {
  it("makes a POST and requires explicit confirmation from the importer", async () => {
    const request = vi.fn().mockResolvedValue(Response.json({ success: true }))
    expect(await refreshHomeAssistantChannels(url, request)).toBe("refreshed")
    expect(request).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ method: "POST", redirect: "error" }),
    )
  })

  it("reports an empty HTTP 200 as a failed refresh", async () => {
    const request = vi.fn().mockResolvedValue(new Response(null))
    expect(await refreshHomeAssistantChannels(url, request)).toBe("failed")
  })

  it("reports an importer failure separately from the Kodi sync", async () => {
    const request = vi.fn().mockResolvedValue(Response.json({ success: false }))
    expect(await refreshHomeAssistantChannels(url, request)).toBe("failed")
  })

  it("skips the network request when no importer is configured", async () => {
    const request = vi.fn()
    expect(await refreshHomeAssistantChannels("", request)).toBe("unconfigured")
    expect(request).not.toHaveBeenCalled()
  })
})
