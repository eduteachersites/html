import React, { useState, useEffect } from "react";
import * as LucideIcons from "lucide-react";
import { BlockInstance } from "@/types/builder";

// ─── Global audio singleton ────────────────────────────────────────────────────
// Only one audio stream should play at a time across all player blocks.
// Any player that starts playback registers itself here; the previous one is stopped.
let _globalActiveAudio: HTMLAudioElement | null = null;
let _globalStopCallback: (() => void) | null = null;

function registerActiveAudio(audio: HTMLAudioElement, stopCb: () => void) {
  if (_globalActiveAudio && _globalActiveAudio !== audio) {
    _globalActiveAudio.pause();
    _globalActiveAudio.src = "";
    if (_globalStopCallback) _globalStopCallback();
  }
  _globalActiveAudio = audio;
  _globalStopCallback = stopCb;
}

function unregisterActiveAudio(audio: HTMLAudioElement) {
  if (_globalActiveAudio === audio) {
    _globalActiveAudio = null;
    _globalStopCallback = null;
  }
}

// Map of font-family CSS values → Google Fonts query strings
const GOOGLE_FONT_MAP: Record<string, string> = {
  "'Inter', sans-serif": "Inter:wght@400;500;600;700;800;900",
  "'Roboto', sans-serif": "Roboto:wght@400;500;700;900",
  "'Open Sans', sans-serif": "Open+Sans:wght@400;500;600;700;800",
  "'Lato', sans-serif": "Lato:wght@400;700;900",
  "'Montserrat', sans-serif": "Montserrat:wght@400;500;600;700;800;900",
  "'Poppins', sans-serif": "Poppins:wght@400;500;600;700;800;900",
  "'Raleway', sans-serif": "Raleway:wght@400;500;600;700;800;900",
  "'Nunito Sans', sans-serif": "Nunito+Sans:wght@400;500;600;700;800;900",
  "'DM Sans', sans-serif": "DM+Sans:wght@400;500;600;700;800;900",
  "'Outfit', sans-serif": "Outfit:wght@400;500;600;700;800;900",
  "'Plus Jakarta Sans', sans-serif": "Plus+Jakarta+Sans:wght@400;500;600;700;800",
  "'Bricolage Grotesque', sans-serif": "Bricolage+Grotesque:wght@400;500;600;700;800",
  "'Figtree', sans-serif": "Figtree:wght@400;500;600;700;800;900",
  "'Geist', sans-serif": "Geist:wght@400;500;600;700;800;900",
};

// Inject a Google Font link tag into the document <head> if not already present
function injectGoogleFont(fontFamily: string) {
  const query = GOOGLE_FONT_MAP[fontFamily];
  if (!query) return;
  const id = `gfont-${query.replace(/[^a-zA-Z0-9]/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
  document.head.appendChild(link);
}

// Dynamically render a Lucide icon by name string (e.g. "Zap", "ArrowRight", "arrow right", "arrow-right")
const DynamicIcon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 32, color }) => {
  // Convert any format to PascalCase: "arrow right", "arrow-right", "arrow_right" → "ArrowRight"
  const toPascalCase = (s: string) =>
    s
      .trim()
      .replace(/[-_\s]+(.)/g, (_, c) => c.toUpperCase())
      .replace(/^(.)/, (_, c) => c.toUpperCase());
  const normalized = name ? toPascalCase(name) : "";
  const IconComponent = (LucideIcons as Record<string, unknown>)[normalized];
  // lucide-react uses forwardRef, not plain functions — check for React element type
  if (!IconComponent) {
    return <span style={{ fontSize: size * 0.8, lineHeight: 1 }}>{name || "?"}</span>;
  }
  const Comp = IconComponent as React.ElementType;
  return <Comp size={size} color={color} strokeWidth={1.5} />;
};

interface BlockRendererProps {
  block: BlockInstance;
}

// ─── StreamPlayer must be defined OUTSIDE BlockRenderer so React never
//     re-creates the component type on re-renders (which would reset all state). ───
interface StreamPlayerProps {
  streamUrl: string;
  radiojarStreamName: string;
  defaultImageUrl: string;
  accentColor: string;
  playerBg: string;
  nameColor: string;
  statusColor: string;
  volIconColor: string;
  metaApiUrl: string;
  stationName: string;
  sectionBg: string;
  playerAlign?: "left" | "center" | "right";
}

const StreamPlayer: React.FC<StreamPlayerProps> = ({
  streamUrl,
  radiojarStreamName,
  defaultImageUrl,
  accentColor,
  playerBg,
  nameColor,
  statusColor,
  volIconColor,
  metaApiUrl,
  stationName,
  sectionBg,
  playerAlign = "center",
}) => {
  const [playing, setPlaying] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [volume, setVolume] = React.useState(0.8);
  const [trackTitle, setTrackTitle] = React.useState<string>("");
  const [trackArtist, setTrackArtist] = React.useState<string>("");
  const [albumArt, setAlbumArt] = React.useState<string>("");
  const [metaStatus, setMetaStatus] = React.useState<string>("");
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const playIntentRef = React.useRef(false);
  const metaPollRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const resolvedUrlRef = React.useRef<string>("");

  // ── RadioJar: fetch now-playing from their public API ──────────────────
  const fetchRadioJarMeta = React.useCallback(async (streamName: string) => {
    if (!streamName) return false;
    try {
      const res = await fetch(
        `https://www.radiojar.com/api/station/${streamName}/now-playing/`,
        { cache: "no-store", signal: AbortSignal.timeout(7000) }
      );
      if (!res.ok) return false;
      const data = await res.json();
      // RadioJar API returns: { song_title, artist_name, image_url, ... }
      const title = data?.song_title || data?.title || "";
      const artist = data?.artist_name || data?.artist || "";
      const art = data?.image_url || data?.thumb || "";
      if (title || artist) {
        setTrackTitle(title || "");
        setTrackArtist(artist || "");
        if (art) setAlbumArt(art);
        else if (defaultImageUrl) setAlbumArt(defaultImageUrl);
        setMetaStatus("RadioJar API ✓");
        return true;
      }
      // Even if no track info, set default image
      if (defaultImageUrl) setAlbumArt(defaultImageUrl);
    } catch (_) {}
    return false;
  }, [defaultImageUrl]);

  // ── RadioJar: build the stream URL from stream name ────────────────────
  const getRadioJarStreamUrl = React.useCallback(async (streamName: string): Promise<string> => {
    if (!streamName) return streamUrl;
    try {
      const res = await fetch(
        `https://www.radiojar.com/api/station/${streamName}/`,
        { cache: "no-store", signal: AbortSignal.timeout(7000) }
      );
      if (res.ok) {
        const data = await res.json();
        const url = data?.stream_url || data?.streamUrl || data?.url || "";
        if (url) return url;
      }
    } catch (_) {}
    // Fallback to common RadioJar URL pattern
    return `https://${streamName}.out.airtime.pro/${streamName}_a`;
  }, [streamUrl]);

  // Resolve a .pls or .m3u playlist URL to the first direct stream URL
  const resolveStreamUrl = React.useCallback(async (url: string): Promise<string> => {
    const lower = url.toLowerCase();
    if (lower.includes(".pls") || lower.includes(".m3u") || lower.includes("format=pls") || lower.includes("format=m3u")) {
      try {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
        const res = await fetch(proxyUrl);
        const text = await res.text();
        if (lower.includes(".pls") || lower.includes("format=pls")) {
          const lines = text.split(/\r?\n/);
          for (const line of lines) {
            const m = line.match(/^File\d+=(.+)$/i);
            if (m) return m[1].trim();
          }
        } else {
          const lines = text.split(/\r?\n/);
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith("#")) return trimmed;
          }
        }
      } catch (_) {}
    }
    return url;
  }, []);

  // --- Metadata polling ---
  const stopMetaPoll = React.useCallback(() => {
    if (metaPollRef.current) {
      clearInterval(metaPollRef.current);
      metaPollRef.current = null;
    }
  }, []);

  // Parse ICY StreamTitle from raw buffer bytes
  const parseIcyTitle = (buf: ArrayBuffer): string => {
    const bytes = new Uint8Array(buf);
    const marker = "StreamTitle='";
    const enc = new TextDecoder("utf-8", { fatal: false });
    const text = enc.decode(bytes);
    const idx = text.indexOf(marker);
    if (idx === -1) return "";
    const start = idx + marker.length;
    const end = text.indexOf("'", start);
    return end === -1 ? "" : text.slice(start, end).trim();
  };

  // Fetch cover art from MusicBrainz / Cover Art Archive (free, no key needed)
  const fetchCoverArt = React.useCallback(async (artist: string, title: string) => {
    if (!artist || !title) return;
    try {
      const q = encodeURIComponent(`recording:"${title}" AND artist:"${artist}"`);
      const mbRes = await fetch(
        `https://musicbrainz.org/ws/2/recording/?query=${q}&limit=1&fmt=json`,
        { headers: { "Accept": "application/json", "User-Agent": "SimpleHTMLSites/1.0" }, signal: AbortSignal.timeout(6000) }
      );
      if (!mbRes.ok) return;
      const mbData = await mbRes.json();
      const releaseId = mbData?.recordings?.[0]?.releases?.[0]?.id;
      if (!releaseId) return;
      const artRes = await fetch(
        `https://coverartarchive.org/release/${releaseId}/front-250`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (artRes.ok) {
        setAlbumArt(artRes.url);
      }
    } catch (_) {}
  }, []);

  // Helper: apply track info from a raw "Artist - Title" or plain string
  const applyTrackRaw = React.useCallback((raw: string, artist?: string, artUrl?: string) => {
    const r = raw.trim();
    if (!r) return false;
    let resolvedArtist = "";
    let resolvedTitle = r;
    if (artist) {
      resolvedArtist = artist.trim();
      resolvedTitle = r;
      setTrackArtist(resolvedArtist);
      setTrackTitle(resolvedTitle);
    } else if (r.includes(" - ")) {
      const parts = r.split(" - ");
      resolvedArtist = parts[0].trim();
      resolvedTitle = parts.slice(1).join(" - ").trim();
      setTrackArtist(resolvedArtist);
      setTrackTitle(resolvedTitle);
    } else {
      setTrackTitle(r);
      setTrackArtist("");
    }
    if (artUrl) {
      setAlbumArt(artUrl);
    } else if (resolvedArtist && resolvedTitle) {
      fetchCoverArt(resolvedArtist, resolvedTitle);
    }
    return true;
  }, [fetchCoverArt]);

  const fetchMeta = React.useCallback(async (url: string) => {
    let parsed: URL;
    try { parsed = new URL(url); } catch { return; }
    const base = `${parsed.protocol}//${parsed.host}`;
    const mount = parsed.pathname;
    setMetaStatus(`Trying...`);

    // ── Method RJ: RadioJar API (highest priority if streamName is set) ──
    if (radiojarStreamName) {
      const ok = await fetchRadioJarMeta(radiojarStreamName);
      if (ok) return;
    }

    // ── Method -1: User-supplied metadata API URL ──
    if (metaApiUrl) {
      try {
        const res = await fetch(metaApiUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
        if (res.ok) {
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("json")) {
            const data = await res.json();
            // RadioJar /api/station/:name/now-playing/ format
            if (data?.song_title !== undefined || data?.artist_name !== undefined) {
              const title = data?.song_title || "";
              const artist = data?.artist_name || "";
              const art = data?.image_url || data?.thumb || "";
              if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
                setMetaStatus("M-1:radiojar-api ✓"); return;
              }
            }
            // AzuraCast /api/nowplaying/:station format
            const np = data?.now_playing || data;
            const title = np?.song?.title || np?.title || np?.track?.title || "";
            const artist = np?.song?.artist || np?.artist || np?.track?.artist || "";
            const art = np?.song?.art || np?.artwork || np?.art || np?.track?.art || "";
            if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
              setMetaStatus("M-1:custom-api ✓"); return;
            }
            const rawStr = JSON.stringify(data);
            const titleMatch = rawStr.match(/"(?:title|song|track)"\s*:\s*"([^"]{2,})"/);
            if (titleMatch && applyTrackRaw(titleMatch[1])) { setMetaStatus("M-1b:custom-api-scan ✓"); return; }
          } else {
            const raw = (await res.text()).trim();
            if (raw && !raw.startsWith("<") && applyTrackRaw(raw)) { setMetaStatus("M-1c:custom-api-text ✓"); return; }
          }
        }
      } catch (_) {}
    }

    // ── Method 0: SomaFM per-channel songs API ──
    try {
      if (base.includes("somafm") || url.includes("somafm") || url.includes("soma.fm")) {
        const mountName = mount.replace(/^\//, "").replace(/\d.*$/, "").replace(/\..*$/, "").toLowerCase() || "groovesalad";
        const somaRes = await fetch(`https://api.somafm.com/songs/${mountName}.json`, {
          cache: "no-store", signal: AbortSignal.timeout(6000)
        });
        if (somaRes.ok) {
          const somaData = await somaRes.json();
          const songs: any[] = somaData?.songs || [];
          const nowPlaying = songs[0];
          if (nowPlaying) {
            const title = nowPlaying.title || nowPlaying.song || "";
            const artist = nowPlaying.artist || "";
            const art = nowPlaying.albumart || "";
            if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
              setMetaStatus(`M0:SomaFM(${mountName}) ✓`); return;
            }
          }
        }
        const chRes = await fetch("https://api.somafm.com/channels.json", {
          cache: "no-store", signal: AbortSignal.timeout(6000)
        });
        if (chRes.ok) {
          const chData = await chRes.json();
          const channels: any[] = chData?.channels || [];
          const ch = channels.find((c: any) => c.id?.toLowerCase() === mountName) || channels[0];
          if (ch) {
            const art = ch.xlimage || ch.image || "";
            if (art) setAlbumArt(art);
            setMetaStatus(`M0b:SomaFM channel art only`);
          }
        }
      }
    } catch (_) {}

    // ── Method 1: Icecast2 /status-json.xsl (direct) ──
    try {
      const res = await fetch(`${base}/status-json.xsl`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = await res.json();
        const sources = data?.icestats?.source;
        const arr = Array.isArray(sources) ? sources : sources ? [sources] : [];
        const src = arr.find((s: any) => s.listenurl?.includes(mount)) || arr[0];
        if (src) {
          const applied = applyTrackRaw(
            src.title || src.song || src["artist-song"] || "",
            src.artist || "",
            src.artwork_url || src.track_art || ""
          );
          if (applied) { setMetaStatus("M1:icecast-direct ✓"); return; }
        }
      }
    } catch (e: any) { setMetaStatus(`M1 fail: ${e?.message}`); }

    // ── Method 2: Shoutcast /7.html ──
    try {
      const res = await fetch(`${base}/7.html`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const text = await res.text();
        const match = text.match(/<body[^>]*>([^<]+)<\/body>/i);
        if (match) {
          const parts = match[1].split(",");
          const firstIsNumeric = /^\d+$/.test(parts[0]?.trim());
          const song = firstIsNumeric ? parts.slice(5).join(",").trim() : parts[0]?.trim();
          if (song && !song.startsWith("<") && song.length > 1) {
            if (applyTrackRaw(song)) { setMetaStatus("M2:shoutcast-7.html ✓"); return; }
          }
          const lastPart = parts[parts.length - 1]?.trim();
          if (lastPart && lastPart !== song && !lastPart.startsWith("<") && lastPart.length > 1) {
            if (applyTrackRaw(lastPart)) { setMetaStatus("M2b:shoutcast-7.html-last ✓"); return; }
          }
        }
      }
    } catch (_) {}

    // ── Method 3: Shoutcast /currentsong ──
    try {
      const res = await fetch(`${base}/currentsong?sid=1`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const raw = (await res.text()).trim();
        if (raw && !raw.startsWith("<") && applyTrackRaw(raw)) { setMetaStatus("M3:currentsong ✓"); return; }
      }
    } catch (_) {}

    // ── Method 4: proxy.cors.sh → Icecast status ──
    try {
      const res = await fetch(`https://proxy.cors.sh/${base}/status-json.xsl`, {
        cache: "no-store",
        headers: { "x-cors-api-key": "temp_" + Math.random() },
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = await res.json();
        const sources = data?.icestats?.source;
        const arr = Array.isArray(sources) ? sources : sources ? [sources] : [];
        const src = arr.find((s: any) => s.listenurl?.includes(mount)) || arr[0];
        if (src && applyTrackRaw(src.title || src.song || "", src.artist || "")) { setMetaStatus("M4:proxy.cors.sh ✓"); return; }
      }
    } catch (_) {}

    // ── Method 5: corsproxy.io → Icecast status ──
    try {
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(base + "/status-json.xsl")}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = await res.json();
        const sources = data?.icestats?.source;
        const arr = Array.isArray(sources) ? sources : sources ? [sources] : [];
        const src = arr.find((s: any) => s.listenurl?.includes(mount)) || arr[0];
        if (src && applyTrackRaw(src.title || src.song || "", src.artist || "")) { setMetaStatus("M5:corsproxy-icecast ✓"); return; }
      }
    } catch (_) {}

    // ── Method 6: corsproxy.io → Shoutcast 7.html ──
    try {
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(base + "/7.html")}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const text = await res.text();
        const match = text.match(/<body[^>]*>([^<]+)<\/body>/i);
        if (match) {
          const parts = match[1].split(",");
          const firstIsNumeric6 = /^\d+$/.test(parts[0]?.trim());
          const song = firstIsNumeric6 ? parts.slice(5).join(",").trim() : (parts[parts.length - 1]?.trim());
          if (song && !song.startsWith("<") && applyTrackRaw(song)) { setMetaStatus("M6:corsproxy-7.html ✓"); return; }
        }
      }
    } catch (_) {}

    // ── Method 7: corsproxy.io → /currentsong ──
    try {
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(base + "/currentsong?sid=1")}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const raw = (await res.text()).trim();
        if (raw && !raw.startsWith("<") && applyTrackRaw(raw)) { setMetaStatus("M7:corsproxy-currentsong ✓"); return; }
      }
    } catch (_) {}

    // ── Method 8: Read ICY metadata inline ──
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        headers: { "Icy-MetaData": "1" },
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);
      if (res.ok || res.status === 206) {
        const buf = await res.arrayBuffer();
        const title = parseIcyTitle(buf);
        if (title && applyTrackRaw(title)) { setMetaStatus("M8:ICY-inline ✓"); return; }
      }
    } catch (_) {}

    // ── Method 9: thingproxy.freeboard.io fallback ──
    try {
      const proxyUrl = `https://thingproxy.freeboard.io/fetch/${base}/status-json.xsl`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = await res.json();
        const sources = data?.icestats?.source;
        const arr = Array.isArray(sources) ? sources : sources ? [sources] : [];
        const src = arr.find((s: any) => s.listenurl?.includes(mount)) || arr[0];
        if (src && applyTrackRaw(src.title || src.song || "", src.artist || "")) { setMetaStatus("M9:thingproxy ✓"); return; }
      }
    } catch (_) {}

    // ── Method 10: allorigins.win ──
    try {
      const target = `${base}/status-json.xsl`;
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(target)}&timestamp=${Date.now()}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const wrapper = await res.json();
        if (wrapper?.contents) {
          let data: any;
          try { data = JSON.parse(wrapper.contents); } catch { data = null; }
          if (data) {
            const sources = data?.icestats?.source;
            const arr = Array.isArray(sources) ? sources : sources ? [sources] : [];
            const src = arr.find((s: any) => s.listenurl?.includes(mount)) || arr[0];
            if (src && applyTrackRaw(src.title || src.song || "", src.artist || "")) { setMetaStatus("M10:allorigins-icecast ✓"); return; }
          }
        }
      }
    } catch (_) {}

    // ── Method 11: allorigins.win → Shoutcast 7.html ──
    try {
      const target = `${base}/7.html`;
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(target)}&timestamp=${Date.now()}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const wrapper = await res.json();
        if (wrapper?.contents) {
          const match = wrapper.contents.match(/<body[^>]*>([^<]+)<\/body>/i);
          if (match) {
            const parts = match[1].split(",");
            const firstIsNumeric11 = /^\d+$/.test(parts[0]?.trim());
            const song = firstIsNumeric11 ? parts.slice(5).join(",").trim() : (parts[parts.length - 1]?.trim());
            if (song && !song.startsWith("<") && applyTrackRaw(song)) { setMetaStatus("M11:allorigins-7.html ✓"); return; }
          }
        }
      }
    } catch (_) {}

    // ── Method 12: RadioBrowser API — station favicon as art ──
    try {
      const rbRes = await fetch(
        `https://de1.api.radio-browser.info/json/stations/byurl/${encodeURIComponent(url)}`,
        { cache: "no-store", signal: AbortSignal.timeout(6000) }
      );
      if (rbRes.ok) {
        const stations: any[] = await rbRes.json();
        if (stations.length > 0) {
          const st = stations[0];
          const npRes = await fetch(
            `https://de1.api.radio-browser.info/json/stations/byuuid/${st.stationuuid}`,
            { cache: "no-store", signal: AbortSignal.timeout(5000) }
          );
          if (npRes.ok) {
            const npData: any[] = await npRes.json();
            const np = npData[0];
            if (np?.lastcheckok) {
              if (np.favicon) setAlbumArt(np.favicon);
              setMetaStatus("M12:RadioBrowser station found (no track info)");
            }
          }
        }
      }
    } catch (_) {}

    // ── Method 13: allorigins → /nowplaying ──
    try {
      const npUrl = `${base}/nowplaying`;
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(npUrl)}&timestamp=${Date.now()}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const wrapper = await res.json();
        const raw = (wrapper?.contents || "").trim();
        if (raw && !raw.startsWith("<") && !raw.startsWith("{") && applyTrackRaw(raw)) {
          setMetaStatus("M13:allorigins-nowplaying ✓"); return;
        }
      }
    } catch (_) {}

    // ── Method 14: AzuraCast /api/nowplaying/:station ──
    try {
      const azuraCastBase = base.replace(/:8000$|:8080$|:8443$/, "");
      const stationGuess = mount.replace(/^\//, "").split("/")[0].replace(/\.[^.]+$/, "") || "radio";
      const azUrl = `${azuraCastBase}/api/nowplaying/${stationGuess}`;
      const res = await fetch(azUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = await res.json();
        const np = data?.now_playing;
        const title = np?.song?.title || "";
        const artist = np?.song?.artist || "";
        const art = np?.song?.art || "";
        if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
          setMetaStatus("M14:azuracast-api ✓"); return;
        }
      }
    } catch (_) {}

    // ── Method 15: AzuraCast via corsproxy ──
    try {
      const azuraCastBase = base.replace(/:8000$|:8080$|:8443$/, "");
      const stationGuess = mount.replace(/^\//, "").split("/")[0].replace(/\.[^.]+$/, "") || "radio";
      const azUrl = `${azuraCastBase}/api/nowplaying/${stationGuess}`;
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(azUrl)}`;
      const res = await fetch(proxyUrl, { cache: "no-store", signal: AbortSignal.timeout(7000) });
      if (res.ok) {
        const data = await res.json();
        const np = data?.now_playing;
        const title = np?.song?.title || "";
        const artist = np?.song?.artist || "";
        const art = np?.song?.art || "";
        if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
          setMetaStatus("M15:azuracast-proxy ✓"); return;
        }
      }
    } catch (_) {}

    // ── Method 16: RadioJar /np endpoint ──
    try {
      if (url.includes("radiojar")) {
        const rjMatch = url.match(/\/\/([\w-]+)\.(?:out\.airtime\.pro|radiojar\.com)/);
        if (rjMatch) {
          const rjKey = rjMatch[1];
          const rjUrl = `https://www.radiojar.com/api/station/${rjKey}/now-playing/`;
          const res = await fetch(rjUrl, { cache: "no-store", signal: AbortSignal.timeout(6000) });
          if (res.ok) {
            const data = await res.json();
            const title = data?.song_title || data?.title || "";
            const artist = data?.artist_name || data?.artist || "";
            const art = data?.image_url || data?.art || "";
            if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
              setMetaStatus("M16:radiojar-api ✓"); return;
            }
          }
        }
      }
    } catch (_) {}

    // ── Method 17: Generic /api/nowplaying on base ──
    try {
      const endpoints = ["/api/nowplaying/1", "/nowplaying.json", "/api/now-playing", "/np.json", "/status.json"];
      for (const ep of endpoints) {
        try {
          const res = await fetch(`${base}${ep}`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
          if (res.ok) {
            const ct = res.headers.get("content-type") || "";
            if (ct.includes("json")) {
              const data = await res.json();
              const np = data?.now_playing || data?.current || data;
              const title = np?.song?.title || np?.title || np?.track || "";
              const artist = np?.song?.artist || np?.artist || "";
              const art = np?.song?.art || np?.art || "";
              if ((title || artist) && applyTrackRaw(title || artist, title ? artist : "", art)) {
                setMetaStatus(`M17:generic-api${ep} ✓`); return;
              }
            }
          }
        } catch (_) {}
      }
    } catch (_) {}

    setMetaStatus("All methods failed — try adding RadioJar Stream Name or Metadata API URL in block settings.");

  }, [applyTrackRaw, metaApiUrl, radiojarStreamName, fetchRadioJarMeta]);

  const startMetaPoll = React.useCallback((url: string) => {
    if (metaPollRef.current) clearInterval(metaPollRef.current);
    fetchMeta(url);
    metaPollRef.current = setInterval(() => fetchMeta(url), 8000);
  }, [fetchMeta]);

  React.useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.volume = volume;

    audio.addEventListener("playing", () => {
      if (playIntentRef.current) {
        setPlaying(true);
        setLoading(false);
        if (resolvedUrlRef.current) {
          startMetaPoll(resolvedUrlRef.current);
        }
      }
    });
    audio.addEventListener("waiting", () => {
      if (playIntentRef.current) setLoading(true);
    });
    audio.addEventListener("canplay", () => {
      if (playIntentRef.current) setLoading(false);
    });
    audio.addEventListener("error", () => {
      if (playIntentRef.current) {
        setLoading(false);
        setPlaying(false);
      }
    });
    audio.addEventListener("stalled", () => {
      if (playIntentRef.current) setLoading(true);
    });
    audio.addEventListener("pause", () => {
      if (!playIntentRef.current) {
        setPlaying(false);
        setLoading(false);
      }
    });

    audioRef.current = audio;
    return () => {
      playIntentRef.current = false;
      audio.pause();
      audio.src = "";
      stopMetaPoll();
      unregisterActiveAudio(audio);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Stop playback whenever the stream URL changes so the old stream doesn't
  // keep playing in the background while a new one starts.
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    playIntentRef.current = false;
    audio.pause();
    audio.src = "";
    setPlaying(false);
    setLoading(false);
    setTrackTitle("");
    setTrackArtist("");
    setAlbumArt("");
    setMetaStatus("");
    stopMetaPoll();
  }, [streamUrl, radiojarStreamName]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing || loading) {
      playIntentRef.current = false;
      audio.pause();
      audio.src = "";
      setPlaying(false);
      setLoading(false);
      setTrackTitle("");
      setTrackArtist("");
      setAlbumArt("");
      setMetaStatus("");
      stopMetaPoll();
    } else {
      if (!streamUrl && !radiojarStreamName) return;
      // Stop any other globally playing audio first
      registerActiveAudio(audio, () => {
        playIntentRef.current = false;
        setPlaying(false);
        setLoading(false);
        setTrackTitle("");
        setTrackArtist("");
        setAlbumArt("");
        setMetaStatus("");
        stopMetaPoll();
      });
      playIntentRef.current = true;
      setLoading(true);
      setPlaying(false);
      const baseUrl = radiojarStreamName ? await getRadioJarStreamUrl(radiojarStreamName) : streamUrl;
      if (!playIntentRef.current) return;
      try {
        const resolvedUrl = await resolveStreamUrl(baseUrl);
        if (!playIntentRef.current) return;
        resolvedUrlRef.current = resolvedUrl;
        startMetaPoll(resolvedUrl);
        audio.src = resolvedUrl;
        audio.load();
        await audio.play();
      } catch (err) {
        if (playIntentRef.current) {
          try {
            await audio.play();
            startMetaPoll(audio.src);
          } catch (_) {
            playIntentRef.current = false;
            setLoading(false);
            setPlaying(false);
            stopMetaPoll();
          }
        }
      }
    }
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  return (
    <section style={{ background: sectionBg, padding: "40px 24px", fontFamily: "'Space Grotesk', 'Inter', sans-serif" }}>
      <style>{`
        @keyframes rj-spin { to { transform: rotate(360deg); } }
        @keyframes rj-pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.4; transform:scale(0.85); } }
        @keyframes rj-glow  { 0%,100% { box-shadow: 0 0 18px ${accentColor}55, 0 0 40px ${accentColor}22; } 50% { box-shadow: 0 0 30px ${accentColor}88, 0 0 60px ${accentColor}33; } }
        @keyframes rj-eq1   { 0%,100% { height:6px; }  50% { height:20px; } }
        @keyframes rj-eq2   { 0%,100% { height:14px; } 50% { height:6px;  } }
        @keyframes rj-eq3   { 0%,100% { height:10px; } 50% { height:22px; } }
        @keyframes rj-eq4   { 0%,100% { height:18px; } 50% { height:8px;  } }
        @keyframes rj-eq5   { 0%,100% { height:8px;  } 50% { height:16px; } }
        @keyframes rj-slide { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes rj-marquee { 0% { transform:translateX(0); } 100% { transform:translateX(-50%); } }
        @keyframes rj-ripple { 0% { transform:scale(1); opacity:0.5; } 100% { transform:scale(2.2); opacity:0; } }
        .rj-vol::-webkit-slider-thumb { width:14px; height:14px; border-radius:50%; background:${accentColor}; cursor:pointer; -webkit-appearance:none; box-shadow:0 0 6px ${accentColor}88; }
        .rj-vol::-webkit-slider-runnable-track { height:4px; border-radius:2px; background:rgba(255,255,255,0.1); }
        .rj-vol::-moz-range-thumb { width:14px; height:14px; border-radius:50%; background:${accentColor}; cursor:pointer; border:none; }
        .rj-play-btn:hover { transform:scale(1.07) !important; }
        .rj-play-btn:active { transform:scale(0.96) !important; }
      `}</style>

      {/* ── Card ── */}
      <div style={{
        maxWidth: 520,
        margin: playerAlign === "left" ? "0 auto 0 0" : playerAlign === "right" ? "0 0 0 auto" : "0 auto",
        background: playerBg,
        borderRadius: 24,
        overflow: "hidden",
        boxShadow: playing
          ? `0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px ${accentColor}33`
          : "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)",
        transition: "box-shadow 0.6s ease",
      }}>

        {/* ── Art Banner ── */}
        <div style={{ position: "relative", height: 200, overflow: "hidden", background: `linear-gradient(135deg, ${playerBg} 0%, #0d1117 100%)` }}>
          {albumArt ? (
            <>
              <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${albumArt})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(28px) brightness(0.5)", transform: "scale(1.15)" }} />
              <img
                src={albumArt}
                alt="Album Art"
                style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 120, height: 120, borderRadius: 16, objectFit: "cover", boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}
                onError={() => setAlbumArt("")}
              />
            </>
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 110, height: 110, borderRadius: "50%", background: "radial-gradient(circle at 50% 50%, #2a2a3a 0%, #111118 60%, #0a0a10 100%)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 24px rgba(0,0,0,0.6)", animation: playing ? "rj-spin 8s linear infinite" : "none" }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: accentColor, opacity: 0.9, boxShadow: `0 0 14px ${accentColor}` }} />
              </div>
            </div>
          )}

          {/* Gradient overlay at bottom */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 80, background: `linear-gradient(to top, ${playerBg}, transparent)` }} />

          {/* Live badge top-right */}
          <div style={{ position: "absolute", top: 14, right: 14, display: "flex", alignItems: "center", gap: 5, background: playing ? `${accentColor}22` : "rgba(0,0,0,0.45)", border: `1px solid ${playing ? accentColor + "55" : "rgba(255,255,255,0.1)"}`, borderRadius: 20, padding: "4px 10px", backdropFilter: "blur(8px)", transition: "all 0.3s" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: playing ? accentColor : loading ? "#f5a623" : "rgba(255,255,255,0.3)", display: "inline-block", animation: playing ? "rj-pulse 1.5s ease-in-out infinite" : loading ? "rj-pulse 0.8s ease-in-out infinite" : "none", boxShadow: playing ? `0 0 8px ${accentColor}` : loading ? "0 0 8px #f5a623" : "none", flexShrink: 0 }} />
            <span style={{ color: playing ? accentColor : loading ? "#f5a623" : "rgba(255,255,255,0.4)", fontSize: "0.65rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>
              {playing ? "Live" : loading ? "Connecting" : "Off Air"}
            </span>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: "20px 24px 24px" }}>

          {/* Station name */}
          <div style={{ color: nameColor, fontFamily: "'Syne', 'Inter', sans-serif", fontWeight: 800, fontSize: "1.25rem", letterSpacing: "-0.01em", marginBottom: 2 }}>
            {stationName}
          </div>

          {/* Track info row */}
          <div style={{ minHeight: 40, marginBottom: 18 }}>
            {(playing || loading) && (trackTitle || trackArtist) ? (
              <div style={{ animation: "rj-slide 0.3s ease-out" }}>
                <div style={{ overflow: "hidden", position: "relative" }}>
                  <div style={{
                    color: "rgba(255,255,255,0.9)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    display: "inline-block",
                    animation: trackTitle.length > 38 ? "rj-marquee 14s linear infinite" : "none",
                    paddingRight: trackTitle.length > 38 ? "3rem" : 0,
                  }}>
                    {trackTitle || "—"}
                    {trackTitle.length > 38 && <>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{trackTitle}</>}
                  </div>
                </div>
                {trackArtist && (
                  <div style={{ color: statusColor, fontSize: "0.78rem", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {trackArtist}
                  </div>
                )}
              </div>
            ) : playing || loading ? (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 22, marginTop: 10 }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ width: 4, borderRadius: 2, background: accentColor, opacity: 0.75, animation: `rj-eq${i} ${0.55 + i * 0.1}s ease-in-out infinite` }} />
                ))}
                <span style={{ color: statusColor, fontSize: "0.75rem", marginLeft: 8, alignSelf: "center" }}>
                  {loading ? "Connecting…" : "Fetching track…"}
                </span>
              </div>
            ) : (
              <div style={{ color: statusColor, fontSize: "0.78rem", marginTop: 8 }}>Click play to tune in</div>
            )}
          </div>

          {/* ── Controls row ── */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>

            {/* Play button */}
            <div style={{ position: "relative", flexShrink: 0 }}>
              {playing && (
                <div style={{ position: "absolute", inset: -4, borderRadius: "50%", border: `2px solid ${accentColor}44`, animation: "rj-ripple 1.8s ease-out infinite" }} />
              )}
              <button
                className="rj-play-btn"
                onClick={togglePlay}
                title={playing ? "Stop" : "Play"}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: playing
                    ? `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`
                    : loading
                    ? `linear-gradient(135deg, #f5a623, #f5a623cc)`
                    : `linear-gradient(135deg, ${accentColor}cc, ${accentColor}88)`,
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  outline: "none",
                  transition: "transform 0.15s ease, box-shadow 0.3s ease",
                  boxShadow: playing
                    ? `0 0 0 0px ${accentColor}44, 0 6px 20px ${accentColor}55`
                    : loading
                    ? "0 6px 20px #f5a62355"
                    : `0 4px 14px ${accentColor}33`,
                  animation: playing ? "rj-glow 2.5s ease-in-out infinite" : "none",
                }}
              >
                {loading ? (
                  <div style={{ width: 20, height: 20, border: "2.5px solid rgba(255,255,255,0.25)", borderTopColor: "white", borderRadius: "50%", animation: "rj-spin 0.7s linear infinite" }} />
                ) : playing ? (
                  <div style={{ width: 14, height: 14, background: "white", borderRadius: 3 }} />
                ) : (
                  <div style={{ width: 0, height: 0, borderTop: "9px solid transparent", borderBottom: "9px solid transparent", borderLeft: "16px solid white", marginLeft: 3 }} />
                )}
              </button>
            </div>

            {/* Volume + slider */}
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 9 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={volIconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                {volume > 0.01 && <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />}
                {volume > 0.5  && <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />}
              </svg>
              <input
                type="range"
                className="rj-vol"
                min={0} max={1} step={0.02}
                value={volume}
                onChange={handleVolume}
                style={{ flex: 1, cursor: "pointer", appearance: "none", WebkitAppearance: "none", height: 4, borderRadius: 2, outline: "none", background: `linear-gradient(to right, ${accentColor} ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%)` }}
              />
              <span style={{ color: statusColor, fontSize: "0.72rem", fontVariantNumeric: "tabular-nums", minWidth: 28, textAlign: "right" }}>
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>

          {/* ── Debug status strip ── */}
          {(playing || loading) && metaStatus && (
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.25)", fontSize: "0.6rem", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {metaStatus}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

// Returns vertical padding for a section based on whether it has a heading
const sp = (hasHeading: boolean, base = 48) => `${hasHeading ? base : Math.round(base * 0.7)}px 32px`;
// Returns bottom margin for a section heading
const hm = (hasSubContent = true) => hasSubContent ? "0 0 40px" : "0";
// Returns bottom margin for optional headings (when there's content below)
const ohm = "0 0 40px";

// ─── Site Nav Menu sub-component (needs useState for hamburger) ─────────────
const SiteNavMenuBlock: React.FC<{ block: BlockInstance }> = ({ block }) => {
  const c = block.config as Record<string, unknown>;
  const logoType = (c.logoType as string) || "text";
  const navFont = (c.navFontFamily as string) || "system-ui, -apple-system, sans-serif";
  injectGoogleFont(navFont);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const navRef = React.useRef<HTMLElement>(null);
  const links = (c.links as { label: string; href: string }[]) || [];

  React.useEffect(() => {
    if (!navRef.current) return;
    const obs = new ResizeObserver(entries => {
      for (const entry of entries) {
        setIsMobile(entry.contentRect.width < 600);
      }
    });
    obs.observe(navRef.current);
    setIsMobile(navRef.current.offsetWidth < 600);
    return () => obs.disconnect();
  }, []);

  React.useEffect(() => {
    if (!isMobile) setMobileNavOpen(false);
  }, [isMobile]);

  const borderColor = (c.bgColor as string)?.toLowerCase() === "#ffffff" || (c.bgColor as string)?.toLowerCase() === "white"
    ? "#e2e8f0"
    : "rgba(255,255,255,0.1)";

  return (
    <nav ref={navRef} style={{ background: c.bgColor as string, padding: "0 32px", borderBottom: `1px solid ${borderColor}`, position: "relative", top: 0, zIndex: 1, fontFamily: navFont }}>
      <div style={{ display: "flex", alignItems: "center", height: 64 }}>
        {/* Logo */}
        <a href={c.logoLinkUrl as string} style={{ fontWeight: 900, fontSize: logoType === "text" ? "1.3rem" : "auto", color: c.textColor as string, textDecoration: "none", letterSpacing: "-0.02em", flex: 1, fontFamily: navFont }}>
          {c.logoText as string}
        </a>
        {/* Desktop links */}
        {!isMobile && (
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            {links.map((link, i) => (
              <a
                key={i}
                href={link.href}
                style={{
                  color: c.textColor as string,
                  textDecoration: "none",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  opacity: 0.9,
                  whiteSpace: "nowrap",
                  fontFamily: navFont,
                }}
              >
                {link.label}
              </a>
            ))}
            {links.length === 0 && (
              <span style={{ color: c.textColor as string, opacity: 0.4, fontSize: "0.85rem" }}>No pages yet</span>
            )}
          </div>
        )}
        {/* Hamburger button */}
        {isMobile && (
          <button
            onClick={() => setMobileNavOpen(o => !o)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", color: c.textColor as string, flexShrink: 0, display: "flex", alignItems: "center" }}
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              {mobileNavOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
              }
            </svg>
          </button>
        )}
      </div>
      {/* Mobile dropdown menu */}
      {isMobile && mobileNavOpen && (
        <div style={{ display: "flex", flexDirection: "column", padding: "8px 0 14px", borderTop: `1px solid ${borderColor}` }}>
          {links.map((link, i) => (
            <a
              key={i}
              href={link.href}
              style={{
                color: c.textColor as string,
                textDecoration: "none",
                opacity: 0.85,
                padding: "10px 0",
                fontSize: "1rem",
                fontFamily: navFont,
                borderBottom: `1px solid ${borderColor}`,
              }}
            >
              {link.label}
            </a>
          ))}
          {links.length === 0 && (
            <span style={{ color: c.textColor as string, opacity: 0.4, fontSize: "0.9rem", padding: "10px 0" }}>No pages yet</span>
          )}
        </div>
      )}
    </nav>
  );
};

// ─── Nav Centered sub-component (needs useState) ───────────────────────────
const NavCenteredBlock: React.FC<{ block: BlockInstance }> = ({ block }) => {
  const c = block.config as Record<string, unknown>;
  const navCenteredFont = (c.navFontFamily as string) || "system-ui, -apple-system, sans-serif";
  injectGoogleFont(navCenteredFont);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const navRef = React.useRef<HTMLElement>(null);
  const links = (c.links as { label: string; href: string }[]) || [];

  React.useEffect(() => {
    if (!navRef.current) return;
    const obs = new ResizeObserver(entries => {
      for (const entry of entries) {
        setIsMobile(entry.contentRect.width < 600);
      }
    });
    obs.observe(navRef.current);
    // Initial check
    setIsMobile(navRef.current.offsetWidth < 600);
    return () => obs.disconnect();
  }, []);

  // Close menu when switching to desktop
  React.useEffect(() => {
    if (!isMobile) setMobileNavOpen(false);
  }, [isMobile]);

  return (
    <nav ref={navRef} style={{ background: c.bgColor as string, borderBottom: "1px solid rgba(255,255,255,0.1)", fontFamily: navCenteredFont, position: "sticky", top: 0, zIndex: 999 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, padding: "0 16px" }}>
        {/* Logo */}
        <div style={{ fontWeight: 800, fontSize: "1.25rem", color: c.textColor as string, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "55%", lineHeight: 1.2 }}>
          {c.logo as string}
        </div>
        {/* Desktop links */}
        {!isMobile && (
          <ul style={{ listStyle: "none", display: "flex", gap: 20, margin: 0, padding: 0, alignItems: "center" }}>
            {links.map((l, i) => (
              <li key={i}><a href={l.href} style={{ color: c.textColor as string, textDecoration: "none", opacity: 0.8, fontSize: "0.9rem", whiteSpace: "nowrap" }}>{l.label}</a></li>
            ))}
          </ul>
        )}
        {/* Hamburger */}
        {isMobile && (
          <button
            onClick={() => setMobileNavOpen(o => !o)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", color: c.textColor as string, flexShrink: 0, display: "flex", alignItems: "center" }}
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              {mobileNavOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
              }
            </svg>
          </button>
        )}
      </div>
      {/* Mobile dropdown */}
      {isMobile && mobileNavOpen && (
        <div style={{ display: "flex", flexDirection: "column", padding: "8px 16px 14px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          {links.map((l, i) => (
            <a key={i} href={l.href} style={{ color: c.textColor as string, textDecoration: "none", opacity: 0.85, padding: "10px 0", fontSize: "1rem", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>{l.label}</a>
          ))}
        </div>
      )}
    </nav>
  );
};

export const BlockRenderer: React.FC<BlockRendererProps> = ({ block }) => {
  const c = block.config as Record<string, unknown>;

  switch (block.type) {
    case "nav-centered":
      return <NavCenteredBlock block={block} />;

    case "hero-split":
      return (
        <section style={{ background: c.bgColor as string, padding: "40px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", gap: 64, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: "3rem", fontWeight: 800, color: c.textColor as string, lineHeight: 1.15, margin: "0 0 16px" }}>{c.headline as string}</h1>
              <p style={{ fontSize: "1.125rem", color: c.textColor as string, opacity: 0.7, margin: "0 0 32px" }}>{c.subheadline as string}</p>
              <a href={c.ctaHref as string} style={{ background: "#00D4AA", color: "#111318", padding: "14px 32px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>{c.ctaText as string}</a>
            </div>
            <div style={{ flex: 1 }}>
              <img src={c.imageUrl as string} alt="Hero" style={{ width: "100%", borderRadius: 12, objectFit: "cover" }} />
            </div>
          </div>
        </section>
      );

    case "hero-centered":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            <h1 style={{ fontSize: "3.5rem", fontWeight: 800, color: c.textColor as string, lineHeight: 1.1, margin: "0 0 20px" }}>{c.headline as string}</h1>
            <p style={{ fontSize: "1.2rem", color: c.textColor as string, opacity: 0.7, margin: "0 0 40px" }}>{c.subheadline as string}</p>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              <a href={c.ctaHref as string} style={{ background: c.accentColor as string, color: "#111318", padding: "14px 32px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>{c.ctaText as string}</a>
              <a href={c.ctaSecondaryHref as string} style={{ border: `2px solid ${c.accentColor}`, color: c.accentColor as string, padding: "14px 32px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>{c.ctaSecondaryText as string}</a>
            </div>
          </div>
        </section>
      );

    case "features-grid":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "40px 32px" : "28px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 32px" }}>{c.headline as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 32 }}>
              {((c.features as { icon: string; title: string; description: string }[]) || []).map((f, i) => (
                <div key={i} style={{ padding: 32, background: "white", borderRadius: 12, border: "1px solid #e5e7eb" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 16 }}>{f.icon || "⚡"}</div>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: c.textColor as string, margin: "0 0 8px" }}>{f.title}</h3>
                  <p style={{ color: c.textColor as string, opacity: 0.7, margin: 0 }}>{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "text-block":
      return (
        <section style={{ background: c.bgColor as string, padding: c.title ? "32px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 800, margin: "0 auto", textAlign: c.alignment as "left" | "center" | "right" }}>
            {c.title && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 20px" }}>{c.title as string}</h2>}
            <p style={{ fontSize: "1.125rem", color: c.textColor as string, opacity: 0.8, lineHeight: 1.8, margin: 0 }} dangerouslySetInnerHTML={{ __html: ((c.body as string) || "").replace(/\n/g, "<br>") }} />
          </div>
        </section>
      );

    case "two-column":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64 }}>
            <div>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 700, color: c.textColor as string, margin: "0 0 16px" }}>{c.leftTitle as string}</h3>
              <p style={{ color: c.textColor as string, opacity: 0.7, lineHeight: 1.7, margin: 0 }} dangerouslySetInnerHTML={{ __html: ((c.leftBody as string) || "").replace(/\n/g, "<br>") }} />
            </div>
            <div>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 700, color: c.textColor as string, margin: "0 0 16px" }}>{c.rightTitle as string}</h3>
              <p style={{ color: c.textColor as string, opacity: 0.7, lineHeight: 1.7, margin: 0 }} dangerouslySetInnerHTML={{ __html: ((c.rightBody as string) || "").replace(/\n/g, "<br>") }} />
            </div>
          </div>
        </section>
      );

    case "testimonials":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "40px 32px" : "28px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 32px" }}>{c.headline as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 32 }}>
              {((c.testimonials as { quote: string; author: string; role: string }[]) || []).map((t, i) => (
                <div key={i} style={{ padding: 32, background: "white", borderRadius: 12, border: "1px solid #e5e7eb" }}>
                  <p style={{ fontStyle: "italic", color: c.textColor as string, margin: "0 0 16px" }}>"{t.quote}"</p>
                  <div style={{ fontWeight: 700, color: c.textColor as string }}>{t.author}</div>
                  <div style={{ color: c.textColor as string, opacity: 0.6, fontSize: "0.875rem" }}>{t.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "cta-banner":
      return (
        <section id={`block-${block.id}`} style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          <h2 style={{ fontSize: "2.5rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 16px" }}>{c.headline as string}</h2>
          <p style={{ fontSize: "1.125rem", color: c.textColor as string, opacity: 0.8, margin: "0 0 32px" }}>{c.subheadline as string}</p>
          <a href={c.ctaHref as string} style={{ background: c.textColor as string, color: c.bgColor as string, padding: "16px 40px", borderRadius: 8, textDecoration: "none", fontWeight: 700, fontSize: "1.125rem" }}>{c.ctaText as string}</a>
        </section>
      );

    case "faq":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 800, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 40px" }}>{c.headline as string}</h2>}
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {((c.faqs as { question: string; answer: string }[]) || []).map((f, i) => (
                <div key={i} style={{ padding: 24, background: "#f9fafb", borderRadius: 12, border: "1px solid #e5e7eb" }}>
                  <h3 style={{ fontSize: "1.125rem", fontWeight: 700, color: c.textColor as string, margin: "0 0 8px" }}>{f.question}</h3>
                  <p style={{ color: c.textColor as string, opacity: 0.7, margin: 0 }}>{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "team":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 40px" }}>{c.headline as string}</h2>}
            <div style={{ display: "flex", gap: 32, justifyContent: "center", flexWrap: "wrap" }}>
              {((c.members as { name: string; role: string; imageUrl: string }[]) || []).map((m, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <img src={m.imageUrl} alt={m.name} style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover", marginBottom: 16, display: "block" }} />
                  <div style={{ fontWeight: 700, color: c.textColor as string }}>{m.name}</div>
                  <div style={{ color: c.textColor as string, opacity: 0.6, fontSize: "0.875rem" }}>{m.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "stats":
      return (
        <section style={{ background: c.bgColor as string, padding: "28px 32px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", textAlign: "center", gap: 32 }}>
            {((c.stats as { value: string; label: string }[]) || []).map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: "2.5rem", fontWeight: 800, color: c.accentColor as string }}>{s.value}</div>
                <div style={{ fontSize: "0.875rem", color: c.textColor as string, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      );

    case "contact-form":
      return (
        <section style={{ background: c.bgColor as string, padding: (c.headline || c.subheadline) ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 12px" }}>{c.headline as string}</h2>}
            {c.subheadline && <p style={{ textAlign: "center", color: c.textColor as string, opacity: 0.7, margin: "0 0 32px" }}>{c.subheadline as string}</p>}
            {c.embedCode ? (
              <div
                style={{ width: "100%" }}
                dangerouslySetInnerHTML={{ __html: c.embedCode as string }}
              />
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <input type="text" placeholder="Your Name" style={{ padding: "12px 16px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: "1rem" }} />
                  <input type="email" placeholder="Your Email" style={{ padding: "12px 16px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: "1rem" }} />
                  <textarea rows={5} placeholder="Your Message" style={{ padding: "12px 16px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: "1rem", resize: "vertical" }} />
                  <button style={{ background: c.accentColor as string, color: "#111318", padding: 14, borderRadius: 8, border: "none", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}>Send Message</button>
                </div>
                <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#9ca3af", marginTop: 16 }}>
                  ℹ️ Add a form embed code in the settings panel to use a real form service (e.g. JotForm, Typeform, Google Forms).
                </p>
              </>
            )}
          </div>
        </section>
      );

    case "pricing":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 40px" }}>{c.headline as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
              {((c.plans as { name: string; price: string; period: string; features: string[]; cta: string; highlighted: boolean }[]) || []).map((plan, i) => (
                <div key={i} style={{ padding: "40px 32px", background: plan.highlighted ? c.accentColor as string : "white", borderRadius: 12, border: plan.highlighted ? "none" : "1px solid #e5e7eb", textAlign: "center" }}>
                  <div style={{ fontSize: "1rem", fontWeight: 600, color: plan.highlighted ? "#111318" : c.textColor as string, marginBottom: 8 }}>{plan.name}</div>
                  <div style={{ fontSize: "3rem", fontWeight: 800, color: plan.highlighted ? "#111318" : c.textColor as string }}>
                    {plan.price}<span style={{ fontSize: "1rem", opacity: 0.6 }}>{plan.period}</span>
                  </div>
                  <ul style={{ listStyle: "none", padding: 0, margin: "24px 0", textAlign: "left" }}>
                    {plan.features.map((f, fi) => (
                      <li key={fi} style={{ padding: "6px 0", color: plan.highlighted ? "#111318" : c.textColor as string, opacity: 0.8 }}>✓ {f}</li>
                    ))}
                  </ul>
                  <a href="#" style={{ display: "block", background: plan.highlighted ? "#111318" : c.accentColor as string, color: plan.highlighted ? "white" : "#111318", padding: "12px 24px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>{plan.cta}</a>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "blog-grid":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 16px" }}>{c.headline as string}</h2>}
            {c.rssFeedUrl && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "10px 16px", marginBottom: 32, fontSize: "0.8rem", color: "#166534" }}>
                <span>📡</span>
                <span><strong>RSS Feed:</strong> {c.rssFeedUrl as string} — Posts will load from this feed on the live site.</span>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 32, marginTop: c.rssFeedUrl ? 0 : 32 }}>
              {((c.posts as { title: string; date: string; excerpt: string; imageUrl: string; href: string }[]) || []).map((post, i) => (
                <div key={i} style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #e5e7eb" }}>
                  {post.imageUrl && <img src={post.imageUrl} alt={post.title} style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />}
                  <div style={{ padding: 24 }}>
                    <div style={{ fontSize: "0.75rem", color: "#9ca3af", marginBottom: 8 }}>{post.date}</div>
                    <h3 style={{ fontSize: "1.125rem", fontWeight: 700, color: c.textColor as string, margin: "0 0 8px" }}>{post.title}</h3>
                    <p style={{ color: c.textColor as string, opacity: 0.7, fontSize: "0.875rem", margin: 0 }}>{post.excerpt}</p>
                  </div>
                </div>
              ))}
              {!c.rssFeedUrl && (!c.posts || (c.posts as unknown[]).length === 0) && (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 48, color: "#9ca3af", border: "2px dashed #e5e7eb", borderRadius: 12 }}>
                  <p style={{ margin: 0, fontSize: "0.9rem" }}>📝 No posts yet — add posts or an RSS feed URL in the settings panel.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      );

    case "image-full":
      return (
        <div style={{ width: "100%", overflow: "hidden", lineHeight: 0 }}>
          <img src={c.imageUrl as string} alt={c.altText as string} style={{ width: "100%", height: c.height as string, objectFit: "cover", display: "block" }} />
          {c.caption && <p style={{ textAlign: "center", padding: 8, background: "#f9fafb", color: "#6b7280", fontSize: "0.875rem", margin: 0 }}>{c.caption as string}</p>}
        </div>
      );

    case "image-gallery":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, margin: "0 0 40px" }}>{c.headline as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
              {((c.images as { url: string; alt: string }[]) || []).map((img, i) => (
                <img key={i} src={img.url} alt={img.alt} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: 8, display: "block" }} />
              ))}
            </div>
          </div>
        </section>
      );

    case "video-embed": {
      const veUrl = (c.videoUrl as string) || "";
      const veIframe = (c.iframeCode as string) || "";
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "32px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 32px" }}>{c.headline as string}</h2>}
            {veUrl ? (
              <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: 12 }}>
                <iframe src={veUrl} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }} allowFullScreen title="Video" />
              </div>
            ) : veIframe ? (
              <div dangerouslySetInnerHTML={{ __html: veIframe }} />
            ) : (
              <div style={{ padding: 48, textAlign: "center", border: "2px dashed #e2e8f0", borderRadius: 12, color: "#94a3b8" }}>Paste a YouTube embed URL or iframe code above</div>
            )}
          </div>
        </section>
      );
    }

    case "map-embed":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "32px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 28px" }}>{c.headline as string}</h2>}
            <div style={{ borderRadius: 12, overflow: "hidden", height: Number(c.height) }}>
              <iframe src={c.mapUrl as string} style={{ width: "100%", height: "100%", border: 0 }} allowFullScreen loading="lazy" title="Map" />
            </div>
          </div>
        </section>
      );

    case "logo-bar":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "40px 32px" : "28px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.headline && <p style={{ textAlign: "center", color: c.textColor as string, textTransform: "uppercase", letterSpacing: "0.1em", fontSize: "0.75rem", marginBottom: 24 }}>{c.headline as string}</p>}
            <div style={{ display: "flex", gap: 48, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
              {((c.logos as { name: string; imageUrl?: string }[]) || []).map((l, i) => (
                l.imageUrl ? (
                  <img key={i} src={l.imageUrl} alt={l.name} style={{ height: 40, maxWidth: 120, objectFit: "contain", opacity: 0.6, filter: "grayscale(100%)" }} />
                ) : (
                  <div key={i} style={{ fontWeight: 700, fontSize: "1.125rem", color: c.textColor as string, opacity: 0.5 }}>{l.name}</div>
                )
              ))}
            </div>
          </div>
        </section>
      );

    case "newsletter":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          {(c.newsletterMode as string) === "embed" ? (
            <div style={{ maxWidth: 600, margin: "0 auto" }} dangerouslySetInnerHTML={{ __html: (c.embedCode as string) || "<p style='color:#94a3b8'>Paste your newsletter embed code in the Edit panel →</p>" }} />
          ) : (
            <>
              <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 12px" }}>{c.headline as string}</h2>
              <p style={{ fontSize: "1.125rem", color: c.textColor as string, opacity: 0.7, margin: "0 0 32px" }}>{c.subheadline as string}</p>
              <div style={{ display: "flex", gap: 12, maxWidth: 480, margin: "0 auto" }}>
                <input type="email" placeholder={c.placeholder as string} style={{ flex: 1, padding: "12px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)", color: c.textColor as string }} />
                <button style={{ background: c.accentColor as string, color: "#111318", padding: "12px 24px", borderRadius: 8, border: "none", fontWeight: 700, cursor: "pointer" }}>{c.ctaText as string}</button>
              </div>
            </>
          )}
        </section>
      );

    case "buy-button":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          <div style={{ maxWidth: 480, margin: "0 auto", padding: 48, border: "1px solid #e5e7eb", borderRadius: 16 }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 8px" }}>{c.productName as string}</h2>
            <div style={{ fontSize: "3rem", fontWeight: 800, color: c.accentColor as string, margin: "16px 0" }}>{c.price as string}</div>
            <p style={{ color: c.textColor as string, opacity: 0.7, margin: "0 0 32px" }}>{c.description as string}</p>
            <a href={c.ctaHref as string} style={{ display: "block", background: c.accentColor as string, color: "#111318", padding: "16px 32px", borderRadius: 8, textDecoration: "none", fontWeight: 700, fontSize: "1.125rem" }}>{c.ctaText as string}</a>
          </div>
        </section>
      );

    case "affiliate-links":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "32px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 800, margin: "0 auto" }}>
            {c.headline && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 28px" }}>{c.headline as string}</h2>}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {((c.links as { name: string; description: string; href: string; badge: string }[]) || []).map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", border: "1px solid #e5e7eb", borderRadius: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, color: c.textColor as string, marginBottom: 4 }}>{l.name}</div>
                    <div style={{ color: c.textColor as string, opacity: 0.6, fontSize: "0.875rem" }}>{l.description}</div>
                  </div>
                  {l.badge && <span style={{ background: "#00D4AA", color: "#111318", padding: "4px 10px", borderRadius: 20, fontSize: "0.75rem", fontWeight: 700 }}>{l.badge}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "donation":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 12px" }}>{c.headline as string}</h2>
          <p style={{ color: c.textColor as string, opacity: 0.7, margin: "0 0 40px" }}>{c.subheadline as string}</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 32 }}>
            {((c.amounts as string[]) || []).map((a, i) => (
              <button key={i} style={{ padding: "12px 24px", border: `2px solid ${c.accentColor}`, borderRadius: 8, background: "transparent", color: c.textColor as string, fontWeight: 700, cursor: "pointer" }}>{a}</button>
            ))}
          </div>
          <a href={c.ctaHref as string} style={{ background: c.accentColor as string, color: "#111318", padding: "14px 40px", borderRadius: 8, textDecoration: "none", fontWeight: 700, fontSize: "1.125rem" }}>{c.ctaText as string}</a>
        </section>
      );

    case "social-proof":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", color: c.accentColor as string, marginBottom: 8 }}>★★★★★</div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, marginBottom: 4 }}>{c.rating as string}/5</div>
          <div style={{ color: c.textColor as string, opacity: 0.6, marginBottom: 16 }}>from {c.reviewCount as string} reviews</div>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: c.textColor as string, margin: 0 }}>{c.headline as string}</h3>
        </section>
      );

    case "countdown":
      return (
        <section style={{ background: c.bgColor as string, padding: "32px 32px", textAlign: "center" }}>
          <h2 style={{ fontSize: "2.5rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 8px" }}>{c.headline as string}</h2>
          <p style={{ color: c.textColor as string, opacity: 0.7, margin: "0 0 24px" }}>{c.subheadline as string}</p>
          <div style={{ display: "flex", gap: 32, justifyContent: "center" }}>
            {[{ v: "07", l: "Days" }, { v: "23", l: "Hours" }, { v: "45", l: "Minutes" }, { v: "12", l: "Seconds" }].map((t, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "3rem", fontWeight: 800, color: c.accentColor as string }}>{t.v}</div>
                <div style={{ color: c.textColor as string, opacity: 0.6, fontSize: "0.75rem", textTransform: "uppercase" }}>{t.l}</div>
              </div>
            ))}
          </div>
        </section>
      );

    case "divider":
      return (
        <div style={{ background: c.bgColor as string, padding: `${c.spacing === "sm" ? "16px" : c.spacing === "lg" ? "48px" : "32px"} 0` }}>
          <hr style={{ border: "none", borderTop: `1px solid ${c.lineColor}`, maxWidth: 1100, margin: "0 auto" }} />
        </div>
      );

    case "footer-simple":
      return (
        <footer style={{ background: c.bgColor as string, padding: 32, textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, flexWrap: "wrap" }}>
            <span style={{ color: c.textColor as string }}>© {c.year as string} {c.companyName as string}. All rights reserved.</span>
            {((c.links as { label: string; href: string }[]) || []).map((l, i) => (
              <a key={i} href={l.href} style={{ color: c.textColor as string, textDecoration: "none", opacity: 0.7 }}>{l.label}</a>
            ))}
          </div>
        </footer>
      );

    case "footer-columns":
      return (
        <footer style={{ background: c.bgColor as string, padding: "40px 32px 24px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr repeat(3,1fr)", gap: 48, marginBottom: 48 }}>
              <div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "white", marginBottom: 12 }}>{c.logo as string}</div>
                <p style={{ color: c.textColor as string, lineHeight: 1.6, margin: 0 }}>{c.tagline as string}</p>
              </div>
              {((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || []).map((col, ci) => (
                <div key={ci}>
                  <h4 style={{ fontWeight: 700, color: "white", margin: "0 0 16px", fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>{col.heading}</h4>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {col.links.map((l, li) => (
                      <li key={li} style={{ marginBottom: 8 }}><a href={l.href} style={{ color: c.textColor as string, textDecoration: "none", opacity: 0.7 }}>{l.label}</a></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 24, color: c.textColor as string, fontSize: "0.875rem" }}>
              © {new Date().getFullYear()} {c.logo as string}. All rights reserved.
            </div>
          </div>
        </footer>
      );

    case "footer-social": {
      const fsSocials = (c.socials as { platform: string; icon?: string; href: string }[]) || [];
      const fsIconColor = (c.iconColor as string) || "#ffffff";
      const fsAccent = (c.accentColor as string) || "#00D4AA";
      const fsAlignment = (c.alignment as string) || "left";
      const fsJustify = fsAlignment === "center" ? "center" : fsAlignment === "right" ? "flex-end" : "flex-start";
      const fsFlexDir: React.CSSProperties["flexDirection"] = fsAlignment === "center" ? "column" : "row";
      // Map platform names to simple SVG paths for common networks
      const socialSvgMap: Record<string, string> = {
        Facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
        Twitter: "M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z",
        Instagram: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01 M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z",
        Linkedin: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z M2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
        YouTube: "M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z M9.75 15.02V8.98l6.33 3.02-6.33 3.02z",
        TikTok: "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.35 6.35 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.79 1.53V6.78a4.85 4.85 0 0 1-1.02-.09z",
        GitHub: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
        Pinterest: "M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.787 1.228-5.207 1.228-5.207s-.314-.627-.314-1.555c0-1.458.847-2.548 1.9-2.548.896 0 1.331.673 1.331 1.48 0 .901-.574 2.252-.872 3.505-.248 1.046.523 1.898 1.551 1.898 1.861 0 3.296-1.962 3.296-4.794 0-2.507-1.803-4.259-4.376-4.259-2.979 0-4.731 2.234-4.731 4.543 0 .899.346 1.86.778 2.387.086.104.098.195.073.301-.079.33-.256 1.046-.29 1.192-.047.192-.156.233-.36.14-1.35-.629-2.195-2.602-2.195-4.19 0-3.411 2.479-6.547 7.146-6.547 3.752 0 6.672 2.674 6.672 6.244 0 3.724-2.348 6.717-5.607 6.717-1.096 0-2.126-.57-2.479-1.241l-.674 2.514c-.244.938-.902 2.113-1.345 2.829C10.695 21.916 11.34 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z",
      };
      const getSocialSvg = (iconName?: string, platform?: string) => {
        const key = iconName || platform || "";
        return socialSvgMap[key] || socialSvgMap[platform || ""] || null;
      };
      return (
        <footer style={{ background: c.bgColor as string, padding: "24px 32px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexDirection: fsFlexDir, alignItems: fsAlignment === "center" ? "center" : "center", justifyContent: fsAlignment === "center" ? "center" : "space-between", flexWrap: "wrap", gap: 16, textAlign: fsAlignment as React.CSSProperties["textAlign"] }}>
            {/* Company name + social icons */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: fsJustify as React.CSSProperties["alignItems"] }}>
              {c.companyName && <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#ffffff" }}>{c.companyName as string}</div>}
              {c.tagline && <p style={{ color: c.textColor as string, margin: 0, fontSize: "0.85rem" }}>{c.tagline as string}</p>}
              <div style={{ display: "flex", gap: 14, marginTop: 4, flexWrap: "wrap", justifyContent: fsJustify }}>
                {fsSocials.map((s, i) => {
                  const svgPath = getSocialSvg(s.icon, s.platform);
                  return (
                    <a key={i} href={s.href} title={s.platform} style={{ display: "inline-flex", alignItems: "center", color: fsIconColor, opacity: 0.85, transition: "opacity 0.2s" }}>
                      {svgPath ? (
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          {svgPath.includes("M9 19") ? (
                            <path d={svgPath} />
                          ) : s.platform === "YouTube" || s.platform === "TikTok" ? (
                            <path d={svgPath} fill="currentColor" stroke="none" />
                          ) : (
                            <path d={svgPath} />
                          )}
                        </svg>
                      ) : (
                        <span style={{ fontSize: "0.8rem" }}>{s.platform}</span>
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
            {/* Terms / Privacy / Contact links */}
            <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center", justifyContent: fsJustify }}>
              {c.termsLabel && <a href={(c.termsHref as string) || "#"} style={{ color: fsAccent, textDecoration: "none", fontSize: "0.875rem", opacity: 0.85 }}>{c.termsLabel as string}</a>}
              {c.privacyLabel && <a href={(c.privacyHref as string) || "#"} style={{ color: fsAccent, textDecoration: "none", fontSize: "0.875rem", opacity: 0.85 }}>{c.privacyLabel as string}</a>}
              {c.contactLabel && <a href={(c.contactHref as string) || "#"} style={{ color: fsAccent, textDecoration: "none", fontSize: "0.875rem", opacity: 0.85 }}>{c.contactLabel as string}</a>}
            </div>
          </div>
        </footer>
      );
    }

    case "analytics-banner":
      return c.showBanner ? (
        <div style={{ background: c.bgColor as string, padding: "12px 32px", textAlign: "center", fontSize: "0.875rem", color: c.textColor as string }}>
          {c.bannerText as string} — {c.provider as string}: {c.trackingId as string}
        </div>
      ) : <></>;

    case "cookie-consent": {
      // In canvas preview we show the banner but clicking accept/decline will hide it
      // The actual dismiss behavior is handled in export via inline JS
      return (
        <div id="cookie-consent-bar" style={{ background: c.bgColor as string, padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, boxShadow: "0 -4px 24px rgba(0,0,0,0.3)" }}>
          <p style={{ color: c.textColor as string, margin: 0, flex: 1 }}>{c.message as string}</p>
          <div style={{ display: "flex", gap: 12 }}>
            <button
              style={{ background: c.accentColor as string, color: "#111318", padding: "8px 20px", borderRadius: 6, border: "none", fontWeight: 700, cursor: "pointer" }}
              onClick={(e) => { const bar = (e.target as HTMLElement).closest("#cookie-consent-bar") as HTMLElement; if (bar) bar.style.display = "none"; }}
            >{c.acceptText as string}</button>
            <button
              style={{ background: "transparent", color: c.textColor as string, padding: "8px 20px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.2)", cursor: "pointer" }}
              onClick={(e) => { const bar = (e.target as HTMLElement).closest("#cookie-consent-bar") as HTMLElement; if (bar) bar.style.display = "none"; }}
            >{c.declineText as string}</button>
          </div>
        </div>
      );
    }

    case "before-after":
      return (
        <section style={{ background: c.bgColor as string, padding: c.headline ? "32px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            {c.headline && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 40px" }}>{c.headline as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
              <div style={{ padding: 32, borderRadius: 12, border: "2px solid #ef4444", background: "rgba(239,68,68,0.05)" }}>
                <div style={{ fontWeight: 700, color: "#ef4444", marginBottom: 12 }}>✗ {c.beforeLabel as string}</div>
                <p style={{ color: c.textColor as string, opacity: 0.8, margin: 0 }}>{c.beforeText as string}</p>
              </div>
              <div style={{ padding: 32, borderRadius: 12, border: `2px solid ${c.accentColor}`, background: "rgba(0,212,170,0.05)" }}>
                <div style={{ fontWeight: 700, color: c.accentColor as string, marginBottom: 12 }}>✓ {c.afterLabel as string}</div>
                <p style={{ color: c.textColor as string, opacity: 0.8, margin: 0 }}>{c.afterText as string}</p>
              </div>
            </div>
          </div>
        </section>
      );

    // ── NEW 35 BLOCKS ───────────────────────────────────────────────────────

    case "ad-300x250": {
      const sideMode = (c.sideMode as string) || "text";
      const layout = (c.layout as string) || "text-left";
      const isStacked = layout === "stacked";
      const bannerFirst = layout === "banner-left";
      const sideEl = sideMode === "html" ? (
        <div style={{ flex: 1, minWidth: 260 }} dangerouslySetInnerHTML={{ __html: (c.sideContent as string) || "" }} />
      ) : (
        <div style={{ flex: 1, minWidth: 260, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {c.sideHeading && <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: c.textColor as string || "#111318", margin: "0 0 12px", lineHeight: 1.2 }}>{c.sideHeading as string}</h2>}
          {c.sideText && <p style={{ color: c.textColor as string || "#111318", fontSize: "1rem", lineHeight: 1.6, margin: 0 }} dangerouslySetInnerHTML={{ __html: ((c.sideText as string) || "").replace(/\n/g, "<br>") }} />}
          {!c.sideHeading && !c.sideText && <p style={{ color: "#94a3b8", fontStyle: "italic" }}>Add heading or text in the Edit panel →</p>}
        </div>
      );
      const bannerEl = (
        <a href={c.destinationLink as string} style={{ flexShrink: 0, display: "block", alignSelf: "center" }}>
          <img src={c.bannerImageUrl as string} alt="Ad 300x250" style={{ width: 300, height: 250, objectFit: "cover", display: "block", border: "1px solid #e2e8f0", borderRadius: 8 }} />
        </a>
      );
      return (
        <section style={{ background: c.bgColor as string, padding: "28px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexDirection: isStacked ? "column" : "row", alignItems: isStacked ? "center" : "stretch", gap: 48, flexWrap: "wrap" }}>
            {bannerFirst ? <>{bannerEl}{sideEl}</> : <>{sideEl}{bannerEl}</>}
          </div>
        </section>
      );
    }

    case "ad-728x90":
      return (
        <section style={{ background: c.bgColor as string, padding: "24px 32px", textAlign: "center" }}>
          <a href={c.destinationLink as string} style={{ display: "inline-block" }}>
            <img src={c.bannerImageUrl as string} alt="Ad 728x90" style={{ width: 728, height: 90, maxWidth: "100%", objectFit: "cover", display: "block", border: "1px solid #e2e8f0" }} />
          </a>
        </section>
      );

    case "app-store-links": {
      const align = (c.alignment as string) || "center";
      const hasHeader = !!(c.sectionTitle || c.subtitle);
      return (
        <section style={{ background: c.bgColor as string, padding: hasHeader ? "36px 32px" : "24px 32px", textAlign: align as "center" | "left" | "right" }}>
          <div style={{ maxWidth: 600, margin: align === "center" ? "0 auto" : "0" }}>
            {c.sectionTitle && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>{c.sectionTitle as string}</h2>}
            {c.subtitle && <p style={{ color: "#64748b", margin: "0 0 24px", fontSize: "1.125rem" }}>{c.subtitle as string}</p>}
            <div style={{ display: "flex", gap: 16, justifyContent: align === "center" ? "center" : "flex-start", flexWrap: "wrap" }}>
              <a href={c.appStoreUrl as string} style={{ display: "flex", alignItems: "center", gap: 10, background: "#000", color: "#fff", padding: "12px 24px", borderRadius: 10, textDecoration: "none", fontWeight: 600 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontSize: "0.65rem", opacity: 0.8 }}>Download on the</div>
                  <div style={{ fontSize: "1rem" }}>App Store</div>
                </div>
              </a>
              <a href={c.googlePlayUrl as string} style={{ display: "flex", alignItems: "center", gap: 10, background: "#000", color: "#fff", padding: "12px 24px", borderRadius: 10, textDecoration: "none", fontWeight: 600 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M3.18 23.76c.37.21.8.24 1.2.09l12.1-6.98-2.59-2.59-10.71 9.48zM.27 1.7C.1 2.06 0 2.47 0 2.92v18.16c0 .45.1.86.27 1.22l.07.07 10.18-10.18v-.24L.34 1.63.27 1.7zM20.37 10.49l-2.6-1.5-2.91 2.91 2.91 2.91 2.62-1.51c.75-.43.75-1.38-.02-1.81zM4.38.15L16.48 7.13l-2.59 2.59L3.18.24c.4-.15.84-.12 1.2.09-.01 0 0-.18 0 0z"/></svg>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontSize: "0.65rem", opacity: 0.8 }}>Get it on</div>
                  <div style={{ fontSize: "1rem" }}>Google Play</div>
                </div>
              </a>
            </div>
          </div>
        </section>
      );
    }

    case "big-numbered-list": {
      const items = (c.items as { text: string }[]) || [];
      return (
        <section style={{ padding: "32px 32px", background: "#ffffff" }}>
          <div style={{ maxWidth: 700, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
            {items.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: c.numberCircleBg as string, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "1.5rem", fontWeight: 800, color: c.numberTextColor as string }}>
                  {i + 1}
                </div>
                <span style={{ fontSize: c.fontSize as string, color: c.textColor as string, fontWeight: (c.bold as boolean) ? 700 : 400, lineHeight: 1.5 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "block-quote": {
      const bqFont = (c.fontFamily as string) || "Georgia, serif";
      const bqItalic = (c.italic as boolean) !== false;
      return (
        <section id={`block-${block.id}`} style={{ background: c.bgColor as string, padding: "40px 32px" }}>
          <div style={{ maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
            {c.showQuoteIcon && <div style={{ fontSize: "3.5rem", lineHeight: 1, color: c.textColor as string, opacity: 0.15, marginBottom: -12, fontFamily: bqFont }}>"</div>}
            <blockquote style={{ fontSize: c.fontSize as string, fontWeight: 700, color: c.textColor as string, lineHeight: 1.35, margin: c.authorName ? "0 0 16px" : "0", fontStyle: bqItalic ? "italic" : "normal", fontFamily: bqFont }} dangerouslySetInnerHTML={{ __html: ((c.quoteText as string) || "").replace(/\n/g, "<br>") }} />
            {c.authorName && <cite style={{ color: c.textColor as string, opacity: 0.6, fontStyle: "normal", fontSize: "0.95rem", fontWeight: 600 }}>— {c.authorName as string}</cite>}
            {c.linkUrl && <div style={{ marginTop: 20 }}><a href={c.linkUrl as string} style={{ color: c.textColor as string, opacity: 0.7, fontSize: "0.9rem", fontWeight: 600, textDecoration: "underline" }}>Continue ↓</a></div>}
          </div>
        </section>
      );
    }

    case "cta-button": {
      const isSolid = (c.visualStyle as string) !== "outline";
      const btnAlign = (c.alignment as string) || "center";
      return (
        <section id={`block-${block.id}`} style={{ padding: "28px 32px", textAlign: btnAlign as "center" | "left" | "right" }}>
          <a
            href={c.destinationLink as string}
            style={{
              display: "inline-block",
              padding: "14px 40px",
              borderRadius: 8,
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "1.1rem",
              background: isSolid ? (c.primaryColor as string) : "transparent",
              color: isSolid ? (c.textColor as string) : (c.primaryColor as string),
              border: isSolid ? "none" : `2px solid ${c.primaryColor}`,
            }}
          >
            {c.buttonLabel as string}
          </a>
        </section>
      );
    }

    case "card-icons": {
      const cols = Number(c.columns) || 3;
      const cards = (c.cards as { icon: string; title: string; description: string }[]) || [];
      return (
        <section style={{ padding: c.sectionTitle ? "36px 32px" : "24px 32px", background: "#ffffff" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.sectionTitle && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 40px" }}>{c.sectionTitle as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: 32 }}>
              {cards.map((card, i) => (
                <div key={i} style={{ padding: 28, border: "1px solid #e2e8f0", borderRadius: 12, textAlign: "center" }}>
                  <div style={{ marginBottom: 12, display: "flex", justifyContent: "center", color: c.iconColor as string }}>
                    <DynamicIcon name={card.icon || "Star"} size={40} color={c.iconColor as string} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a", marginBottom: 8 }}>{card.title}</div>
                  <div style={{ color: "#64748b", fontSize: "0.9rem" }}>{card.description}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "custom-header-code":
      return (
        <div style={{ background: "#1e293b", padding: "16px 24px", borderLeft: "4px solid #00D4AA" }}>
          <div style={{ color: "#00D4AA", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Custom Header Code</div>
          <div style={{ color: "#94a3b8", fontSize: "0.8rem", fontFamily: "monospace" }}>
            {(c.code as string) ? `${(c.code as string).slice(0, 80)}…` : "No code added yet. Click to edit."}
          </div>
        </div>
      );

    case "custom-html":
      return (
        <div style={{ width: "100%", overflow: "visible" }} dangerouslySetInnerHTML={{ __html: (c.code as string) || "" }} />
      );

    case "form-embed": {
      const embedCode = (c.embedCode as string) || "";
      const bgColor = (c.bgColor as string) || "#ffffff";
      const headline = c.headline as string | undefined;
      const srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:0;font-family:sans-serif;background:${bgColor}}</style></head><body>${embedCode}</body></html>`;
      return (
        <section style={{ background: bgColor, padding: "40px 32px" }}>
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            {headline && (
              <h2 style={{ fontSize: "1.75rem", fontWeight: 700, color: "#111318", marginBottom: 24, textAlign: "center" }}>
                {headline}
              </h2>
            )}
            {embedCode ? (
              <iframe
                key={embedCode}
                srcDoc={srcdoc}
                sandbox="allow-scripts allow-forms allow-popups allow-same-origin allow-top-navigation"
                style={{ width: "100%", minHeight: 500, border: "none", display: "block" }}
                scrolling="no"
                onLoad={(e) => {
                  try {
                    const iframe = e.currentTarget;
                    const body = iframe.contentDocument?.body;
                    if (body) {
                      const resize = () => {
                        iframe.style.height = body.scrollHeight + "px";
                      };
                      resize();
                      new ResizeObserver(resize).observe(body);
                    }
                  } catch {}
                }}
              />
            ) : (
              <div style={{ border: "2px dashed #d1d5db", borderRadius: 12, padding: "48px 32px", textAlign: "center", color: "#9ca3af", fontSize: 15 }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
                <p style={{ margin: 0, fontWeight: 600 }}>Paste your form embed code</p>
                <p style={{ margin: "8px 0 0", fontSize: 13 }}>Supports Jotform, Typeform, Google Forms, and any HTML embed</p>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "embed-video": {
      const yt = (c.youtubeUrl as string) || "";
      const iframe = (c.iframeCode as string) || "";
      let embedSrc = "";
      if (yt) {
        const match = yt.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (match) embedSrc = `https://www.youtube.com/embed/${match[1]}`;
      }
      return (
        <section style={{ padding: "28px 32px", background: "#ffffff" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            {embedSrc ? (
              <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: 12 }}>
                <iframe src={embedSrc} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }} allowFullScreen title="Video" />
              </div>
            ) : iframe ? (
              <div style={{ textAlign: "center" }} dangerouslySetInnerHTML={{ __html: iframe }} />
            ) : (
              <div style={{ padding: 48, textAlign: "center", border: "2px dashed #e2e8f0", borderRadius: 12, color: "#94a3b8" }}>Add a YouTube URL or embed code</div>
            )}
          </div>
        </section>
      );
    }

    case "faq-accordion":
      return <FaqAccordionBlock c={c} />;

    case "featured-text-grid":
      return (
        <section style={{ background: c.bgColor as string, padding: "28px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
            <div style={{ fontSize: "3.5rem", fontWeight: 900, color: c.textColor as string, lineHeight: 1.05 }}>{c.leftHeroText as string}</div>
            <div style={{ color: c.textColor as string, opacity: 0.75, fontSize: "1.1rem", lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: ((c.rightDescription as string) || "").replace(/\n/g, "<br>") }} />
          </div>
        </section>
      );

    case "footer-plain": {
      const fpAlign = (c.alignment as string) || "center";
      return (
        <footer style={{ background: c.bgColor as string, padding: "32px", textAlign: fpAlign as "center" | "left" | "right", borderTop: "1px solid #e2e8f0" }}>
          {c.showHeart && c.heartText && (
            <div style={{ color: c.textColor as string, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: fpAlign === "center" ? "center" : "flex-start", gap: 6 }}>
              <span style={{ color: "#ef4444", fontSize: "1.1rem" }}>♥</span>
              <span style={{ fontSize: "0.9rem" }}>{c.heartText as string}</span>
            </div>
          )}
          <div style={{ color: c.textColor as string, fontSize: "0.875rem" }}>{c.copyrightText as string}</div>
        </footer>
      );
    }

    case "footer-with-columns": {
      const cols2 = (c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [];
      const socials = (c.socials as { platform: string; href: string; icon: string }[]) || [];
      const socialColors: Record<string, string> = { twitter: "#1da1f2", facebook: "#1877f2", instagram: "#e1306c", linkedin: "#0a66c2", tiktok: "#010101", youtube: "#ff0000", whatsapp: "#25d366" };
      return (
        <footer style={{ background: c.bgColor as string, padding: "48px 32px 24px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(cols2.length, 1)},1fr)`, gap: 40, marginBottom: 32 }}>
              {cols2.map((col, ci) => (
                <div key={ci}>
                  <div style={{ fontWeight: 700, color: "#ffffff", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "0.8rem" }}>{col.heading}</div>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {col.links.map((l, li) => (
                      <li key={li} style={{ marginBottom: 8 }}><a href={l.href} style={{ color: c.textColor as string, textDecoration: "none", fontSize: "0.9rem" }}>{l.label}</a></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {socials.length > 0 && (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {socials.map((s, si) => (
                  <a key={si} href={s.href} style={{ width: 36, height: 36, borderRadius: "50%", background: socialColors[s.platform.toLowerCase()] || "#64748b", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "#fff", fontSize: "0.8rem", fontWeight: 700 }}>
                    {s.platform.slice(0, 1).toUpperCase()}
                  </a>
                ))}
              </div>
            )}
          </div>
        </footer>
      );
    }

    case "footer-terms":
      return (
        <footer style={{ background: c.bgColor as string, padding: "20px 32px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <span style={{ color: c.textColor as string, fontSize: "0.875rem" }}>❤ {c.madeWithText as string}</span>
            <div style={{ display: "flex", gap: 24 }}>
              {[
                { label: c.termsLabel as string, href: c.termsHref as string },
                { label: c.privacyLabel as string, href: c.privacyHref as string },
                { label: c.contactLabel as string, href: c.contactHref as string },
              ].map((link, i) => (
                <a key={i} href={link.href} style={{ color: c.accentColor as string, fontSize: "0.875rem", textDecoration: "none", opacity: 0.85 }}>{link.label}</a>
              ))}
            </div>
          </div>
        </footer>
      );

    case "full-width-callout":
      return (
        <section id={`block-${block.id}`} style={{ background: c.bgColor as string, padding: "40px 48px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32, flexWrap: "wrap" }}>
            <div style={{ fontSize: "1.75rem", fontWeight: 800, color: c.textColor as string, flex: 1 }}>{c.calloutText as string}</div>
            <a href={c.buttonLink as string} style={{ background: c.buttonBg as string, color: c.buttonTextColor as string, padding: "14px 36px", borderRadius: 8, textDecoration: "none", fontWeight: 700, fontSize: "1.1rem", flexShrink: 0 }}>{c.buttonText as string}</a>
          </div>
        </section>
      );

    case "google-adsense":
      return (
        <div style={{ background: "#fefce8", padding: "16px 24px", borderLeft: "4px solid #f59e0b" }}>
          <div style={{ color: "#92400e", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Google AdSense</div>
          <div style={{ color: "#78350f", fontSize: "0.8rem", fontFamily: "monospace" }}>
            {(c.code as string) ? `${(c.code as string).slice(0, 80)}…` : "No AdSense code added. Click to edit."}
          </div>
        </div>
      );

    case "google-analytics":
      return (
        <div style={{ background: "#f0fdf4", padding: "16px 24px", borderLeft: "4px solid #22c55e" }}>
          <div style={{ color: "#166534", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Google Analytics</div>
          <div style={{ color: "#15803d", fontSize: "0.8rem", fontFamily: "monospace" }}>
            {(c.code as string) ? `${(c.code as string).slice(0, 80)}…` : "No Analytics code added. Click to edit."}
          </div>
        </div>
      );

    case "hero-image": {
      const darken = Number(c.overlayDarken) || 0;
      return (
        <section style={{ position: "relative", width: "100%" }}>
          <img
            src={c.heroImageUrl as string}
            alt="Hero"
            style={{ display: "block", width: "100%", height: "auto" }}
          />
          {darken > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${darken})` }} />}
          {(c.heroTitle || c.subtitle) && (
            <div style={{ position: "absolute", inset: 0, zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 32px" }}>
              {c.heroTitle && <h1 style={{ fontSize: "3.5rem", fontWeight: 900, color: "#ffffff", margin: "0 0 16px", textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>{c.heroTitle as string}</h1>}
              {c.subtitle && <p style={{ fontSize: "1.25rem", color: "rgba(255,255,255,0.85)", margin: 0 }}>{c.subtitle as string}</p>}
            </div>
          )}
        </section>
      );
    }

    case "hero-text": {
      const htAlign = (c.textAlignment as string) || "center";
      return (
        <section style={{ padding: c.headlineText ? "40px 32px" : "28px 32px", textAlign: htAlign as "center" | "left" | "right" }}>
          <div style={{ maxWidth: 800, margin: htAlign === "center" ? "0 auto" : "0" }}>
            <h1 style={{ fontSize: "3.5rem", fontWeight: 900, color: c.textColor as string, margin: "0 0 16px", lineHeight: 1.1 }}>{c.headlineText as string}</h1>
            {c.subHeadline && <p style={{ fontSize: "1.25rem", color: c.textColor as string, opacity: 0.7, margin: 0 }}>{c.subHeadline as string}</p>}
          </div>
        </section>
      );
    }

    case "image-block": {
      const layout = (c.layout as string) || "full";
      return (
        <section style={{ padding: "28px 32px", background: (c.bgColor as string) || "#ffffff" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {layout === "full" && (
              <div style={{ textAlign: (c.alignment as "center" | "left" | "right") || "center" }}>
                <img src={c.imageUrl as string} alt={(c.alt1 as string) || "Image"} style={{ maxWidth: "100%", borderRadius: 8, display: "inline-block" }} />
              </div>
            )}
            {layout === "two-col" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                <img src={c.imageUrl as string} alt={(c.alt1 as string) || "Image 1"} style={{ width: "100%", borderRadius: 8, objectFit: "cover" }} />
                <img src={c.imageUrl2 as string} alt={(c.alt2 as string) || "Image 2"} style={{ width: "100%", borderRadius: 8, objectFit: "cover" }} />
              </div>
            )}
            {layout === "three-col" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
                <img src={c.imageUrl as string} alt={(c.alt1 as string) || "Image 1"} style={{ width: "100%", borderRadius: 8, objectFit: "cover" }} />
                <img src={c.imageUrl2 as string} alt={(c.alt2 as string) || "Image 2"} style={{ width: "100%", borderRadius: 8, objectFit: "cover" }} />
                <img src={c.imageUrl3 as string} alt={(c.alt3 as string) || "Image 3"} style={{ width: "100%", borderRadius: 8, objectFit: "cover" }} />
              </div>
            )}
          </div>
        </section>
      );
    }

    case "image-text": {
      const imgLeft = (c.imageSide as string) !== "right";
      const imgEl = (
        <img
          src={c.imageUrl as string}
          alt={(c.imageAlt as string) || "Image"}
          style={{ width: "100%", borderRadius: 12, objectFit: "cover" }}
        />
      );
      const textEl = (
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: c.textColor as string, margin: "0 0 16px", lineHeight: 1.2 }}>
            {c.headline as string}
          </h2>
          <p style={{ fontSize: "1rem", color: c.textColor as string, opacity: 0.75, lineHeight: 1.75, margin: "0 0 28px" }} dangerouslySetInnerHTML={{ __html: ((c.body as string) || "").replace(/\n/g, "<br>") }} />
          {(c.ctaText as string) && (
            <a
              href={(c.ctaHref as string) || "#"}
              style={{
                display: "inline-block",
                padding: "12px 28px",
                background: c.accentColor as string,
                color: "#ffffff",
                borderRadius: 8,
                fontWeight: 700,
                fontSize: "0.95rem",
                textDecoration: "none",
                alignSelf: "flex-start",
              }}
            >
              {c.ctaText as string}
            </a>
          )}
        </div>
      );
      return (
        <section style={{ padding: "40px 32px", background: c.bgColor as string }}>
          <div
            style={{
              maxWidth: 1100,
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 64,
              alignItems: "center",
            }}
          >
            {imgLeft ? <>{imgEl}{textEl}</> : <>{textEl}{imgEl}</>}
          </div>
        </section>
      );
    }

    case "my-feed": {
      const channels = (c.channels as { type: string; name: string; embedCode: string }[]) || [];
      return (
        <section style={{ background: c.bgColor as string, padding: c.feedTitle ? "40px 32px" : "28px 32px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            {c.feedTitle && <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a", margin: "0 0 24px" }}>{c.feedTitle as string}</h2>}
            {channels.map((ch, ci) => (
              <div key={ci} style={{ marginBottom: 32, border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                <div style={{ background: "#f8fafc", padding: "12px 20px", fontWeight: 600, fontSize: "0.9rem", color: "#475569", borderBottom: "1px solid #e2e8f0" }}>
                  {ch.type} — {ch.name}
                </div>
                {ch.embedCode ? (
                  <div dangerouslySetInnerHTML={{ __html: ch.embedCode }} />
                ) : (
                  <div style={{ padding: 32, textAlign: "center", color: "#94a3b8" }}>Add embed code to this channel</div>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "my-stream": {
      const rjId = (c.radiojarStreamName as string) || "";
      // Build RadioJar stream URL directly from the stream ID
      // Pass streamUrl directly so HTML5 audio plays without re-fetching via the API
      // Still pass radiojarStreamName so metadata (track title/art) is fetched separately
      const rjStreamUrl = rjId ? `https://stream.radiojar.com/${rjId}` : "";
      return (
        <StreamPlayer
          streamUrl={rjStreamUrl}
          radiojarStreamName={""}
          defaultImageUrl={""}
          accentColor={(c.playerAccentColor as string) || "#3b82f6"}
          playerBg={(c.playerBgColor as string) || "#1e293b"}
          nameColor={(c.stationNameColor as string) || "#ffffff"}
          statusColor={"#64748b"}
          volIconColor={"#64748b"}
          metaApiUrl={rjId ? `https://www.radiojar.com/api/station/${rjId}/now-playing/` : ""}
          stationName={(c.stationName as string) || "My Stream"}
          sectionBg={(c.sectionBgColor as string) || "#111318"}
          playerAlign={((c.playerAlign as string) || "center") as "left" | "center" | "right"}
        />
      );
    }

    case "other-analytics":
      return (
        <div style={{ background: "#faf5ff", padding: "16px 24px", borderLeft: "4px solid #a855f7" }}>
          <div style={{ color: "#6b21a8", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Other Analytics</div>
          <div style={{ color: "#7e22ce", fontSize: "0.8rem", fontFamily: "monospace" }}>
            {(c.code as string) ? `${(c.code as string).slice(0, 80)}…` : "No analytics code added. Click to edit."}
          </div>
        </div>
      );

    case "picture-gallery": {
      const pgCols = Number(c.columns) || 3;
      const photos = (c.photos as { url: string; caption: string }[]) || [];
      return (
        <section style={{ background: c.bgColor as string, padding: c.galleryHeading ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.galleryHeading && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 32px", textAlign: "center" }}>{c.galleryHeading as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${pgCols},1fr)`, gap: 16 }}>
              {photos.map((photo, pi) => (
                <div key={pi} style={{ borderRadius: 8, overflow: "hidden", position: "relative" }}>
                  <img src={photo.url} alt={photo.caption || `Photo ${pi + 1}`} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block" }} />
                  {photo.caption && <div style={{ background: "rgba(0,0,0,0.55)", color: "#fff", padding: "6px 10px", position: "absolute", bottom: 0, left: 0, right: 0, fontSize: "0.8rem" }}>{photo.caption}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "pricing-table": {
      const ptPlans = (c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || [];
      const hasPtHeader = !!(c.sectionTitle || c.subtitle);
      return (
        <section style={{ background: c.bgColor as string, padding: hasPtHeader ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.sectionTitle && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>{c.sectionTitle as string}</h2>}
            {c.subtitle && <p style={{ textAlign: "center", color: "#64748b", margin: "0 0 32px" }}>{c.subtitle as string}</p>}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(ptPlans.length, 1)},1fr)`, gap: 24 }}>
              {ptPlans.map((plan, pi) => (
                <div key={pi} style={{ padding: "40px 32px", background: plan.isPopular ? "#0f172a" : "#ffffff", borderRadius: 16, border: plan.isPopular ? "none" : "1px solid #e2e8f0", textAlign: "center", position: "relative" }}>
                  {plan.isPopular && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "#22c55e", color: "#fff", fontSize: "0.7rem", fontWeight: 700, padding: "4px 12px", borderRadius: 20, textTransform: "uppercase" }}>Most Popular</div>}
                  <div style={{ fontWeight: 700, color: plan.isPopular ? "#fff" : "#0f172a", fontSize: "1.1rem", marginBottom: 8 }}>{plan.name}</div>
                  <div style={{ fontSize: "3rem", fontWeight: 900, color: plan.isPopular ? "#00D4AA" : "#0f172a", marginBottom: 24 }}>${plan.price}</div>
                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", textAlign: "left" }}>
                    {(plan.features || []).map((f, fi) => (
                      <li key={fi} style={{ padding: "6px 0", color: plan.isPopular ? "#94a3b8" : "#475569", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ color: "#22c55e" }}>✓</span> {f}
                      </li>
                    ))}
                  </ul>
                  <a href="#" style={{ display: "block", background: plan.isPopular ? "#00D4AA" : "#0f172a", color: plan.isPopular ? "#0f172a" : "#fff", padding: "12px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>Get Started</a>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "regular-text": {
      const rtAlign = (c.alignment as string) || "left";
      const listStyle = (c.listStyle as string) || "none";
      const bodyHtml = (c.bodyContent as string) || "";
      const styledBody = listStyle !== "none"
        ? `<${listStyle === "bullet" ? "ul" : "ol"} style="padding-left:1.5rem;">${bodyHtml.split("\n").filter(Boolean).map(l => `<li>${l}</li>`).join("")}</${listStyle === "bullet" ? "ul" : "ol"}>`
        : bodyHtml.replace(/\n/g, "<br>");
      return (
        <section style={{ padding: c.headline ? "40px 32px" : "28px 32px" }}>
          <div style={{ maxWidth: 800, margin: rtAlign === "center" ? "0 auto" : "0", textAlign: rtAlign as "center" | "left" | "right" }}>
            {c.headline && <h2 style={{ fontSize: "1.75rem", fontWeight: 700, color: c.textColor as string, margin: "0 0 16px" }}>{c.headline as string}</h2>}
            <div style={{ color: c.textColor as string, lineHeight: 1.75, fontSize: "1rem" }} dangerouslySetInnerHTML={{ __html: styledBody }} />
          </div>
        </section>
      );
    }

    case "share-this-page": {
      const spChannels = (c.channels as string[]) || [];
      const spAlign = (c.alignment as string) || "center";
      const shareButtons = [
        { key: "twitter", label: "X", bg: "#000000", icon: "𝕏" },
        { key: "facebook", label: "F", bg: "#1877f2", icon: "F" },
        { key: "whatsapp", label: "W", bg: "#25d366", icon: "W" },
        { key: "email", label: "@", bg: "#64748b", icon: "✉" },
        { key: "linkedin", label: "in", bg: "#0a66c2", icon: "in" },
        { key: "copylink", label: "🔗", bg: "#e2e8f0", icon: "🔗", darkText: true },
      ];
      return (
        <section style={{ background: c.widgetBg as string, padding: c.widgetTitle ? "32px 32px" : "20px 32px", textAlign: spAlign as "center" | "left" | "right" }}>
          {c.widgetTitle && <div style={{ fontWeight: 700, fontSize: "1rem", color: "#0f172a", marginBottom: 12 }}>{c.widgetTitle as string}</div>}
          <div style={{ display: "flex", gap: 8, justifyContent: spAlign === "center" ? "center" : "flex-start", flexWrap: "wrap" }}>
            {shareButtons.filter(b => spChannels.includes(b.key)).map((btn, bi) => (
              <a key={bi} href="#" title={btn.key.charAt(0).toUpperCase() + btn.key.slice(1)} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: btn.bg, color: btn.darkText ? "#0f172a" : "#fff", textDecoration: "none", fontWeight: 700, fontSize: "0.8rem", flexShrink: 0 }}>
                {btn.icon}
              </a>
            ))}
          </div>
        </section>
      );
    }

    case "site-nav-menu":
      return <SiteNavMenuBlock block={block} />;

    case "social-links": {
      const slAlign = (c.alignment as string) || "center";
      const socialItems = [
        { key: "twitterUrl", label: "Twitter", color: "#1da1f2" },
        { key: "facebookUrl", label: "Facebook", color: "#1877f2" },
        { key: "instagramUrl", label: "Instagram", color: "#e1306c" },
        { key: "linkedinUrl", label: "LinkedIn", color: "#0a66c2" },
        { key: "tiktokUrl", label: "TikTok", color: "#010101" },
      ];
      return (
        <section style={{ padding: "40px 32px", textAlign: slAlign as "center" | "left" | "right" }}>
          <div style={{ display: "flex", gap: 16, justifyContent: slAlign === "center" ? "center" : "flex-start", flexWrap: "wrap" }}>
            {socialItems.filter(s => c[s.key] && c[s.key] !== "#").map((s, si) => (
              <a key={si} href={c[s.key] as string} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: "50%", background: s.color, color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "0.8rem" }}>
                {s.label.slice(0, 1)}
              </a>
            ))}
            {socialItems.every(s => !c[s.key] || c[s.key] === "#") && (
              <div style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Add social URLs to display icons</div>
            )}
          </div>
        </section>
      );
    }

    case "team-members": {
      const tmMembers = (c.members as { name: string; imageUrl: string; bio: string }[]) || [];
      return (
        <section style={{ background: (c.sectionBg as string) || "#ffffff", padding: c.sectionTitle ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.sectionTitle && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 40px" }}>{c.sectionTitle as string}</h2>}
            <div style={{ display: "flex", gap: 32, justifyContent: "center", flexWrap: "wrap" }}>
              {tmMembers.map((m, mi) => (
                <div key={mi} style={{ textAlign: "center", maxWidth: 200 }}>
                  <img src={m.imageUrl} alt={m.name} style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover", marginBottom: 16, display: "block", margin: "0 auto 16px" }} />
                  <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: 4 }}>{m.name}</div>
                  <div style={{ color: "#64748b", fontSize: "0.85rem", lineHeight: 1.5 }}>{m.bio}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "testimonials-block": {
      const tbTests = (c.testimonials as { quote: string; author: string; avatarUrl: string }[]) || [];
      return (
        <section style={{ padding: c.sectionTitle ? "36px 32px" : "24px 32px", background: "#ffffff" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.sectionTitle && <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 40px" }}>{c.sectionTitle as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(tbTests.length, 3)},1fr)`, gap: 24 }}>
              {tbTests.map((t, ti) => (
                <div key={ti} style={{ padding: 28, border: "1px solid #e2e8f0", borderRadius: 16 }}>
                  <p style={{ color: "#374151", lineHeight: 1.7, fontStyle: "italic", margin: "0 0 20px" }}>"{t.quote}"</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {t.avatarUrl ? (
                      <img src={t.avatarUrl} alt={t.author} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontWeight: 700 }}>
                        {t.author.slice(0, 1)}
                      </div>
                    )}
                    <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.9rem" }}>{t.author}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "text-columns": {
      const colCount = Number(c.columnLayout) || 2;
      const tcCols = (c.columns as { content: string }[]) || [];
      return (
        <section style={{ padding: "28px 32px", background: "#ffffff" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: `repeat(${colCount},1fr)`, gap: 40 }}>
            {tcCols.map((col, ci) => (
              <div key={ci} style={{ color: "#374151", lineHeight: 1.75 }} dangerouslySetInnerHTML={{ __html: col.content }} />
            ))}
          </div>
        </section>
      );
    }

    case "video-gallery-rows": {
      const vgRows = (c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [];
      return (
        <section style={{ background: c.bgColor as string, padding: c.sectionHeading ? "48px 32px" : "32px 32px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            {c.sectionHeading && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#ffffff", margin: "0 0 28px" }}>{c.sectionHeading as string}</h2>}
            {vgRows.map((row, ri) => (
              <div key={ri} style={{ marginBottom: 48 }}>
                <h3 style={{ color: "#ffffff", fontWeight: 700, marginBottom: 16, fontSize: "1.1rem" }}>{row.category}</h3>
                <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8 }}>
                  {row.videos.map((v, vi) => (
                    <div key={vi} style={{ minWidth: 280, background: "#1e293b", borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
                      <div style={{ position: "relative", paddingBottom: "56.25%", height: 0 }}>
                        <div dangerouslySetInnerHTML={{ __html: v.embedCode.replace(/<iframe/, '<iframe style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allowfullscreen') }} style={{ position: "absolute", inset: 0 }} />
                      </div>
                      {v.description && <div style={{ padding: "10px 14px", color: "#94a3b8", fontSize: "0.85rem" }}>{v.description}</div>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "web-feature-cards": {
      const wfcCols = Number(c.columns) || 2;
      const wfcCards = (c.cards as { imageUrl: string; title: string; description: string }[]) || [];
      return (
        <section style={{ background: c.bgColor as string, padding: c.sectionTitle ? "36px 32px" : "24px 32px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {c.sectionTitle && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 32px", textAlign: "center" }}>{c.sectionTitle as string}</h2>}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${wfcCols},1fr)`, gap: 32 }}>
              {wfcCards.map((card, ci) => (
                <div key={ci} style={{ border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden" }}>
                  {card.imageUrl && <img src={card.imageUrl} alt={card.title} style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />}
                  <div style={{ padding: 24 }}>
                    <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a", marginBottom: 8 }}>{card.title}</div>
                    <div style={{ color: "#64748b", fontSize: "0.9rem", lineHeight: 1.6 }}>{card.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "website-seo":
      return (
        <div style={{ background: "#eff6ff", padding: "20px 24px", borderLeft: "4px solid #3b82f6", borderRadius: "0 8px 8px 0" }}>
          <div style={{ color: "#1e40af", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>SEO Settings (invisible on published site)</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div><span style={{ color: "#64748b", fontSize: "0.8rem" }}>Page:</span> <span style={{ fontWeight: 600, color: "#1e40af", fontSize: "0.85rem" }}>{c.internalName as string}</span></div>
            <div><span style={{ color: "#64748b", fontSize: "0.8rem" }}>Slug:</span> <span style={{ fontWeight: 600, color: "#1e40af", fontSize: "0.85rem" }}>/{c.urlSlug as string}.html</span></div>
            <div><span style={{ color: "#64748b", fontSize: "0.8rem" }}>Title:</span> <span style={{ fontWeight: 600, color: "#1e40af", fontSize: "0.85rem" }}>{c.seoTitle as string}</span></div>
            <div style={{ gridColumn: "1/-1" }}><span style={{ color: "#64748b", fontSize: "0.8rem" }}>Description:</span> <span style={{ color: "#475569", fontSize: "0.85rem" }}>{c.seoDescription as string}</span></div>
          </div>
        </div>
      );

    case "radiojar-player":
    case "aiir-player":
    case "live365-player":
    case "radiokingo-player":
    case "zenofm-player":
    case "other-radio-player":
      return <RadioEmbedBlock c={c} />;

    default:
      return (
        <section style={{ padding: 32, textAlign: "center", color: "#6b7280", background: "#f9fafb" }}>
          <p>Block: {block.type}</p>
        </section>
      );
  }
};

// Sub-component for FAQ accordion (needs state)
const FaqAccordionBlock: React.FC<{ c: Record<string, unknown> }> = ({ c }) => {
  const [open, setOpen] = useState<number | null>(null);
  const faqs = (c.faqs as { question: string; answer: string }[]) || [];
  return (
    <section style={{ background: c.bgColor as string, padding: c.sectionTitle ? "36px 32px" : "24px 32px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        {c.sectionTitle && <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 32px", textAlign: "center" }}>{c.sectionTitle as string}</h2>}
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {faqs.map((faq, fi) => (
            <div key={fi} style={{ borderBottom: "1px solid #e2e8f0" }}>
              <button
                onClick={() => setOpen(open === fi ? null : fi)}
                style={{ width: "100%", textAlign: "left", padding: "18px 0", background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}
              >\n                <span style={{ fontWeight: 600, color: "#0f172a", fontSize: "1rem" }}>{faq.question}</span>
                <span style={{ color: "#64748b", fontSize: "1.2rem", transform: open === fi ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
              </button>
              {open === fi && (
                <div style={{ paddingBottom: 18, color: "#475569", lineHeight: 1.7, fontSize: "0.95rem" }}>{faq.answer}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Radio Embed Block (iframe) ───────────────────────────────────────────────
const RadioEmbedBlock: React.FC<{ c: Record<string, unknown> }> = ({ c }) => {
  const iframeCode = (c.iframeCode as string) || "";
  const sectionBg = (c.sectionBgColor as string) || "#ffffff";
  const playerAlign = (c.playerAlign as string) || "center";
  const alignItems = playerAlign === "left" ? "flex-start" : playerAlign === "right" ? "flex-end" : "center";
  const justifyContent = playerAlign === "left" ? "flex-start" : playerAlign === "right" ? "flex-end" : "center";

  return (
    <section style={{ background: sectionBg, padding: "32px 16px", display: "flex", flexDirection: "column", alignItems, justifyContent }}>
      {iframeCode ? (
        <div
          style={{ display: "flex", justifyContent, width: "100%" }}
          dangerouslySetInnerHTML={{ __html: iframeCode }}
        />
      ) : (
        <div style={{
          border: "2px dashed #94a3b8",
          borderRadius: 8,
          padding: "32px 48px",
          textAlign: "center",
          color: "#94a3b8",
          maxWidth: 480,
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📻</div>
          <div style={{ fontWeight: 600, marginBottom: 4, color: "#64748b" }}>No embed code yet</div>
          <div style={{ fontSize: 13 }}>Click this block to open the config panel and paste your radio player's iframe embed code.</div>
        </div>
      )}
    </section>
  );
};

// ─── RadioJar Player Block (legacy — kept to avoid reference errors) ──────────
const RadiojarPlayerBlock: React.FC<{ c: Record<string, unknown> }> = ({ c }) => {
  const streamName = (c.streamName as string) || "";
  const autoplayProp = !!(c.autoplay);
  const defaultImage = (c.defaultImage as string) || "https://www.radiojar.com/img/sample_images/Radio_Stations_Avatar_BLUE.png";

  const playerBg = (c.playerBgColor as string) || "#1e293b";
  const playBtnColor = (c.playButtonColor as string) || "#ffffff";
  const playBtnBg = (c.playButtonBgColor as string) || "#3b82f6";
  const controlsColor = (c.controlsColor as string) || "#94a3b8";
  const trackInfoColor = (c.trackInfoColor as string) || "#ffffff";
  const volumeBarColor = (c.volumeBarColor as string) || "#3b82f6";
  const nowPlayingLabelColor = (c.nowPlayingLabelColor as string) || "#94a3b8";
  const sectionBg = (c.sectionBgColor as string) || "#ffffff";

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const metaPollRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [volume, setVolume] = React.useState(80);
  const [albumArt, setAlbumArt] = React.useState(defaultImage);
  const [trackTitle, setTrackTitle] = React.useState("");
  const [trackArtist, setTrackArtist] = React.useState("");
  const [showVolume, setShowVolume] = React.useState(false);

  const streamUrl = streamName ? `https://stream.radiojar.com/${streamName}` : "";
  const metaUrl = streamName ? `https://www.radiojar.com/api/station/${streamName}/now-playing/` : "";

  const fetchMeta = React.useCallback(async () => {
    if (!metaUrl) return;
    try {
      const res = await fetch(metaUrl, { cache: "no-store", signal: AbortSignal.timeout(7000) });
      if (!res.ok) return;
      const data = await res.json();
      const title = data?.song_title || data?.title || "";
      const artist = data?.artist_name || data?.artist || "";
      const art = data?.image_url || data?.thumb || "";
      if (title) setTrackTitle(title);
      if (artist) setTrackArtist(artist);
      if (art) setAlbumArt(art);
      else if (!title && !artist) setAlbumArt(defaultImage);
    } catch (_) {}
  }, [metaUrl, defaultImage]);

  React.useEffect(() => {
    if (playing) {
      fetchMeta();
      metaPollRef.current = setInterval(fetchMeta, 15000);
    } else {
      if (metaPollRef.current) clearInterval(metaPollRef.current);
    }
    return () => { if (metaPollRef.current) clearInterval(metaPollRef.current); };
  }, [playing, fetchMeta]);

  React.useEffect(() => {
    if (autoplayProp && streamUrl) {
      handlePlay();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlay = async () => {
    if (!streamUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = "none";
    }
    const audio = audioRef.current;
    // Stop any other globally active audio before starting this one
    registerActiveAudio(audio, () => {
      setPlaying(false);
      setLoading(false);
    });
    audio.volume = volume / 100;
    audio.muted = muted;
    setLoading(true);
    try {
      audio.src = streamUrl;
      await audio.play();
      setPlaying(true);
    } catch (_) {}
    setLoading(false);
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    setPlaying(false);
    setLoading(false);
  };

  const togglePlay = () => { playing ? handlePause() : handlePlay(); };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  };

  const handleVolume = (v: number) => {
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v / 100;
    if (v === 0) { setMuted(true); if (audioRef.current) audioRef.current.muted = true; }
    else { setMuted(false); if (audioRef.current) audioRef.current.muted = false; }
  };

  // Unmount cleanup
  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        unregisterActiveAudio(audioRef.current);
      }
    };
  }, []);

  // Stop playback when stream name changes so old audio doesn't bleed through
  React.useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.src = "";
    setPlaying(false);
    setLoading(false);
  }, [streamName]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Full RadioJar-style player render ──────────────────────────────────────
  return (
    <section style={{ background: sectionBg, padding: "40px 24px" }}>
      <div style={{
        maxWidth: 520,
        margin: "0 auto",
        background: playerBg,
        borderRadius: 14,
        padding: "20px 24px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.35)",
        fontFamily: "sans-serif",
      }}>
        {/* Top row: album art + track info */}
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 16 }}>
          {/* Album art */}
          <div style={{
            width: 80,
            height: 80,
            borderRadius: 10,
            overflow: "hidden",
            flexShrink: 0,
            background: "rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <img
              src={albumArt || defaultImage}
              alt="album art"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              onError={(e) => { (e.target as HTMLImageElement).src = defaultImage; }}
            />
          </div>

          {/* Track info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {(trackTitle || trackArtist) ? (
              <>
                <div style={{ color: nowPlayingLabelColor, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Now playing:</div>
                <div style={{ color: trackInfoColor, fontWeight: 700, fontSize: "1rem", lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {trackArtist && <span style={{ color: nowPlayingLabelColor }}>{trackArtist} — </span>}
                  <span>"{trackTitle}"</span>
                </div>
              </>
            ) : (
              <div style={{ color: nowPlayingLabelColor, fontSize: "0.85rem", marginTop: 4 }}>
                {streamName ? (playing || loading ? "Loading track info…" : "Press play to start") : "Enter Stream Name in settings"}
              </div>
            )}
          </div>
        </div>

        {/* Controls row: play/pause · mute · volume bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Play / Pause / Loading button */}
          <button
            onClick={togglePlay}
            disabled={!streamName}
            title={playing ? "Pause" : "Play"}
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: streamName
                ? `linear-gradient(135deg, ${playBtnBg}, ${playBtnBg}cc)`
                : "rgba(255,255,255,0.1)",
              border: "none",
              cursor: streamName ? "pointer" : "not-allowed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "transform 0.1s, box-shadow 0.1s",
              boxShadow: playing ? `0 0 0 4px ${playBtnBg}33` : "none",
            }}
            onMouseEnter={e => { if (streamName) (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.07)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
          >
            {loading ? (
              /* Spinner */
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={playBtnColor} strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 2a10 10 0 1 0 10 10" style={{ animation: "rj-spin 0.8s linear infinite", transformOrigin: "center", display: "block" }} />
                <style>{`@keyframes rj-spin { to { transform: rotate(360deg); } }`}</style>
              </svg>
            ) : playing ? (
              /* Pause icon */
              <svg width="20" height="20" viewBox="0 0 24 24" fill={playBtnColor}>
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              /* Play triangle */
              <svg width="20" height="20" viewBox="0 0 24 24" fill={playBtnColor}>
                <polygon points="5,3 21,12 5,21" />
              </svg>
            )}
          </button>

          {/* Mute button */}
          <button
            onClick={toggleMute}
            title={muted ? "Unmute" : "Mute"}
            onMouseEnter={() => setShowVolume(true)}
            onMouseLeave={() => setShowVolume(false)}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: "4px 2px",
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            {muted || volume === 0 ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={controlsColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : volume < 50 ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={controlsColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={controlsColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          {/* Volume slider */}
          <div
            style={{ flex: 1, position: "relative", height: 20, display: "flex", alignItems: "center" }}
            onMouseEnter={() => setShowVolume(true)}
            onMouseLeave={() => setShowVolume(false)}
          >
            {/* Track */}
            <div style={{ width: "100%", height: 4, background: "rgba(255,255,255,0.15)", borderRadius: 4, position: "relative", cursor: "pointer" }}>
              {/* Fill */}
              <div style={{ width: `${muted ? 0 : volume}%`, height: "100%", background: volumeBarColor, borderRadius: 4, transition: "width 0.1s" }} />
              {/* Thumb — show on hover */}
              {showVolume && (
                <div style={{
                  position: "absolute",
                  top: "50%",
                  left: `${muted ? 0 : volume}%`,
                  transform: "translate(-50%, -50%)",
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: volumeBarColor,
                  boxShadow: "0 0 0 3px rgba(255,255,255,0.2)",
                  pointerEvents: "none",
                }} />
              )}
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volume}
              onChange={e => handleVolume(Number(e.target.value))}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: 0,
                cursor: "pointer",
                margin: 0,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
