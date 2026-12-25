import { describe, expect, it, vi } from "vitest"
import { createServerEntry } from "./server"
import { getActiveStreamsM3u } from "~/server/m3u"
import { getActiveSeriesM3u } from "~/server/series"

vi.mock("@tanstack/react-start/server", () => ({
  createStartHandler: vi.fn(),
  defaultStreamHandler: vi.fn(),
}))
vi.mock("~/db", () => ({ db: {}, channels: {}, media: {} }))
vi.mock("~/server/kodi", () => ({ runKodiSync: vi.fn() }))
vi.mock("~/server/yaml", () => ({ getActiveChannelsYaml: vi.fn() }))
vi.mock("~/server/m3u", () => ({ getActiveStreamsM3u: vi.fn() }))
vi.mock("~/server/series", () => ({ getActiveSeriesM3u: vi.fn() }))

describe("GET /opus/m3u", () => {
  const request = new Request("https://example.com/opus/m3u")
  const fallback = vi.fn(() => new Response(null, { status: 404 }))
  const server = createServerEntry({ fetch: fallback })
  const header = "#EXTM3U\n"

  it("serves channels, movies, and series in order under one header", async () => {
    const channel = '#EXTINF:-1 group-title="News",Live News\nhttps://example.com/live/1\n'
    const movie = '#EXTINF:-1 group-title="Movies",Movie\nhttps://example.com/movie/2.mp4\n'
    const episode = '#EXTINF:-1 group-title="Show",Episode 1\nhttps://example.com/series/3.mp4\n'
    vi.mocked(getActiveStreamsM3u).mockImplementation(async (table) => ({
      m3u: header + (table === "channels" ? channel : movie),
      count: 1,
    }))
    vi.mocked(getActiveSeriesM3u).mockResolvedValue({ m3u: header + episode, count: 1 })

    const response = await server.fetch(request)

    expect(response.status).toBe(200)
    expect(response.headers.get("Content-Type")).toBe("audio/x-mpegurl; charset=utf-8")
    expect(response.headers.get("Content-Disposition")).toBe('inline; filename="opus.m3u"')
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    expect(await response.text()).toBe(header + channel + movie + episode)
    expect(fallback).not.toHaveBeenCalled()
  })

  it("returns a valid header when no streams are active", async () => {
    vi.mocked(getActiveStreamsM3u).mockResolvedValue({ m3u: header, count: 0 })
    vi.mocked(getActiveSeriesM3u).mockResolvedValue({ m3u: header, count: 0 })

    const response = await server.fetch(request)

    expect(await response.text()).toBe(header)
  })
})
