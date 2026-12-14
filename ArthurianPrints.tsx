import * as React from "react"
import { addPropertyControls } from "framer"

const BASE = "https://raw.githubusercontent.com/nabilrahman/arthurian-prints/main/"

type Size = { key: string; label: string; use: string; w: number; h: number; print: string }

const SIZES: Size[] = [
    { key: "phone", label: "Phone & web", use: "Wallpaper, social posts, slides", w: 1080, h: 1440, print: "Prints sharp up to 3.5 × 4.75 in" },
    { key: "small-print", label: "Photo print", use: "4 × 6, 5 × 7, cards and small prints", w: 1800, h: 2400, print: "Sharp up to 6 × 8 in" },
    { key: "a4-frame", label: "Framed print", use: "A4, Letter, 8 × 10, 9 × 12 frames", w: 2700, h: 3600, print: "Sharp up to 9 × 12 in" },
    { key: "large-print", label: "Poster", use: "A3, A2, 16 × 20, 18 × 24", w: 4500, h: 6000, print: "Sharp up to 15 × 20 in · 22 × 30 in for posters" },
    { key: "billboard", label: "Banner & mural", use: "Banners, murals, vertical billboards, large canvas", w: 6912, h: 9216, print: "23 × 31 in up close · 11 × 15 ft from a distance" },
]

type Work = { slug: string; title: string; on: string; sub: string; note: string }

const WORKS: Work[] = [
    { slug: "arthurian-sword-in-stone", title: "The Sword in the Stone", on: "Arthur", sub: "The rightful king", note: "A sword stood fixed in an anvil on a stone in a churchyard, and whoever drew it out would be king. Knights and lords failed; the young Arthur drew it out with ease." },
    { slug: "arthurian-merlin", title: "Merlin in Brocéliande", on: "Myrddin", sub: "The enchanter", note: "Merlin, prophet and enchanter, who arranged Arthur’s birth and guided his reign. In the French romances he is enchanted by the Lady of the Lake and sealed away in the forest of Brocéliande." },
    { slug: "arthurian-gawain", title: "Gawain at the Green Chapel", on: "Gwalchmai", sub: "The knight who kept his word", note: "A year after beheading the Green Knight, Gawain kneels to take the return blow, as promised. The knight spares him with a nick on the neck, for the green girdle he kept back." },
    { slug: "arthurian-perceval", title: "Perceval and the Grail", on: "Peredur", sub: "The silent guest", note: "At the castle of the wounded Fisher King, Perceval watches the Grail and the bleeding lance pass by, but says nothing. Because he does not ask, the king stays wounded and the land waste." },
]

const SANS = "'Atkinson Hyperlegible', system-ui, sans-serif"
const SERIF = "'Cormorant Garamond', Georgia, serif"
const SHARE_TEXT = "Paintings of the Arthurian legends, free to download and print: https://nabilrahman.com/arthurian"

// Vellum ground, oak-gall ink, forest green accent
const C = {
    bg: "#EFEBE1",
    surface: "#E3DDCF",
    line: "rgba(30,40,30,0.14)",
    text: "#1E241E",
    muted: "#545A50",
    accent: "#2F5D3A"
}

const ICONOGRAPHY: { h: string; t: string }[] = [
    { h: "Sword in the stone", t: "The test of the true king. Malory sets the sword in an anvil on a block of stone in a London churchyard on New Year’s Day." },
    { h: "Round Table", t: "A table with no head, so no knight could claim a higher seat than another. Wace first mentions it, around 1155." },
    { h: "Lady of the Lake", t: "The enchantress of the water who gives Arthur his sword Excalibur and, in the French romances, learns Merlin’s magic and binds him." },
    { h: "Hawthorn", t: "In the French Prose Merlin, Viviane, the Lady of the Lake, shuts Merlin in an invisible tower beneath a hawthorn in Brocéliande, with a spell he taught her." },
    { h: "Pentangle", t: "The five-pointed star on Gawain’s shield. The poem says it stands for his five senses, five fingers, five wounds of Christ, five joys of Mary and five knightly virtues." },
    { h: "Green girdle", t: "The silk belt the lady of the castle gives Gawain, said to protect its wearer. He keeps it secret, and after his trial wears it as a mark of his fault." },
    { h: "Holly bough", t: "The Green Knight rides into Camelot at Christmas holding a holly branch in one hand and an axe in the other." },
    { h: "The Grail", t: "In Chrétien de Troyes it is a jewelled serving dish; later writers made it the cup of the Last Supper. The question Perceval fails to ask is whom it serves." },
    { h: "Fisher King", t: "The wounded keeper of the Grail, who fishes because he cannot ride or hunt. His wound and his kingdom heal only when the right question is asked." },
]

function fileName(slug: string, s: Size) {
    return `${slug}-${s.key}-${s.w}x${s.h}.jpg`
}
function mb(b?: number) {
    if (!b) return ""
    return b < 1e6 ? `${Math.round(b / 1e3)} KB` : `${(b / 1e6).toFixed(1)} MB`
}

function useWidth() {
    const ref = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1200)
    React.useLayoutEffect(() => {
        if (!ref.current) return
        const ro = new ResizeObserver((e) => setW(e[0].contentRect.width))
        ro.observe(ref.current)
        return () => ro.disconnect()
    }, [])
    return [ref, w] as const
}

function DownloadButton({ slug, size }: { slug: string; size: Size }) {
    const [state, setState] = React.useState<"idle" | "busy" | "done">("idle")
    const name = fileName(slug, size)
    const url = BASE + name
    const onClick = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (state === "busy") return
        setState("busy")
        try {
            const r = await fetch(url)
            if (!r.ok) throw new Error(String(r.status))
            const blob = await r.blob()
            const a = document.createElement("a")
            a.href = URL.createObjectURL(blob)
            a.download = name
            document.body.appendChild(a)
            a.click()
            a.remove()
            setTimeout(() => URL.revokeObjectURL(a.href), 4000)
            setState("done")
            setTimeout(() => setState("idle"), 2500)
        } catch {
            window.open(url, "_blank", "noopener")
            setState("idle")
        }
    }
    return (
        <a
            href={url}
            onClick={onClick}
            aria-label={`Download ${size.label}, ${size.w} by ${size.h} pixels`}
            style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                minWidth: 124,
                minHeight: 44,
                padding: "0 16px",
                borderRadius: 999,
                border: `1px solid ${state === "done" ? C.accent : "rgba(30,27,24,0.38)"}`,
                background: state === "done" ? C.accent : "transparent",
                color: state === "done" ? "#fff" : C.text,
                font: `600 14px/1 ${SANS}`,
                textDecoration: "none",
                cursor: state === "busy" ? "progress" : "pointer",
                whiteSpace: "nowrap",
                transition: "background .2s, border-color .2s",
            }}
        >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            {state === "busy" ? "Preparing…" : state === "done" ? "Saved" : "Download"}
        </a>
    )
}

function useBytes(slug: string) {
    const [bytes, setBytes] = React.useState<number[]>([])
    React.useEffect(() => {
        let live = true
        Promise.all(
            SIZES.map((s) =>
                fetch(BASE + fileName(slug, s), { method: "HEAD" })
                    .then((r) => (r.ok ? Number(r.headers.get("content-length")) || 0 : 0))
                    .catch(() => 0)
            )
        ).then((b) => live && setBytes(b))
        return () => {
            live = false
        }
    }, [slug])
    return bytes
}

function WorkBlock({ work, index, narrow }: { work: Work; index: number; narrow: boolean }) {
    const preview = BASE + fileName(work.slug, SIZES[0])
    const bytes = useBytes(work.slug)
    return (
        <section
            aria-labelledby={`w-${work.slug}`}
            style={{
                display: "grid",
                gridTemplateColumns: narrow ? "1fr" : "minmax(0, 5fr) minmax(0, 6fr)",
                gap: narrow ? 24 : 56,
                alignItems: "start",
                padding: narrow ? "40px 0" : "72px 0",
                borderTop: `1px solid ${C.line}`,
            }}
        >
            <figure style={{ margin: 0, position: narrow ? "static" : "sticky", top: 32 }}>
                <img
                    src={preview}
                    alt={`${work.title} (${work.on}): free painting of an Arthurian legend to download and print`}
                    loading={index === 0 ? "eager" : "lazy"}
                    width={1080}
                    height={1440}
                    style={{ display: "block", width: "100%", height: "auto", aspectRatio: "3 / 4", objectFit: "cover", borderRadius: 2, background: C.surface, boxShadow: "0 1px 2px rgba(40,30,20,.18), 0 14px 40px rgba(40,30,20,.18)" }}
                />
            </figure>
            <div>
                <div style={{ font: `500 13px/1 ${SANS}`, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted }}>
                    {String(index + 1).padStart(2, "0")} / {String(WORKS.length).padStart(2, "0")}
                </div>
                <h2 id={`w-${work.slug}`} style={{ margin: "14px 0 8px", font: `500 ${narrow ? 34 : 44}px/1.05 ${SERIF}`, color: C.text }}>
                    {work.title}
                </h2>
                <div style={{ margin: "0 0 14px", display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 14px" }}>
                    <span lang="cy" style={{ font: `italic 500 ${narrow ? 22 : 24}px/1.4 ${SERIF}`, color: C.accent }}>{work.on}</span>
                    <span style={{ font: `400 15px/1.3 ${SANS}`, color: C.muted }}>{work.sub}</span>
                </div>
                <p style={{ margin: "0 0 28px", maxWidth: 520, font: `400 17px/1.55 ${SANS}`, color: C.muted }}>
                    {work.note}
                </p>
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {SIZES.map((s, i) => (
                        <li
                            key={s.key}
                            style={{
                                display: "flex",
                                flexWrap: narrow ? "wrap" : "nowrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 16,
                                padding: "18px 0",
                                borderTop: `1px solid ${C.line}`,
                                borderBottom: i === SIZES.length - 1 ? `1px solid ${C.line}` : undefined,
                            }}
                        >
                            <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                                <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                                    <span style={{ font: `700 16px/1.3 ${SANS}`, color: C.text }}>{s.label}</span>
                                    <span style={{ font: `400 14px/1.3 ${SANS}`, color: C.muted, fontVariantNumeric: "tabular-nums" }}>
                                        {s.w.toLocaleString()} × {s.h.toLocaleString()} px{bytes[i] ? ` · ${mb(bytes[i])}` : ""}
                                    </span>
                                </div>
                                <div style={{ marginTop: 4, font: `400 14px/1.45 ${SANS}`, color: C.muted }}>
                                    {s.use}. {s.print}.
                                </div>
                            </div>
                            <DownloadButton slug={work.slug} size={s} />
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}

function ArtistNote({ narrow }: { narrow: boolean }) {
    return (
        <aside aria-labelledby="artist-note" style={{ margin: narrow ? "36px 0 0" : "48px 0 0", maxWidth: 720 }}>
            <div id="artist-note" style={{ font: `500 13px/1 ${SANS}`, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>
                A note from the artist
            </div>
            <p style={{ margin: "0 0 14px", font: `italic 500 ${narrow ? 22 : 26}px/1.35 ${SERIF}`, color: C.text }}>
                I’m an artist, and these images are my work. The legends of Arthur grew from Welsh tales and Geoffrey of Monmouth’s history of around 1136 into the French romances and Thomas Malory’s Le Morte d’Arthur, finished around 1470. The Pre-Raphaelites painted them in jewel colours four hundred years later. These follow them, with my face as the model.
            </p>
            <p style={{ margin: "0 0 16px", font: `400 16px/1.6 ${SANS}`, color: C.muted }}>
                Each painting takes one scene from the medieval texts. The images are free for anyone to use.
            </p>
            <div style={{ font: `500 15px/1.4 ${SANS}`, color: C.text }}>— Nabil Rahman</div>
        </aside>
    )
}

function IconographySection({ narrow }: { narrow: boolean }) {
    return (
        <section id="reading" aria-labelledby="reading-h" style={{ borderTop: `1px solid ${C.line}`, padding: narrow ? "40px 0 48px" : "72px 0 80px" }}>
            <h2 id="reading-h" style={{ margin: "0 0 6px", font: `500 ${narrow ? 34 : 44}px/1.05 ${SERIF}` }}>
                Reading the paintings
            </h2>
            <div style={{ margin: "0 0 28px", font: `italic 500 ${narrow ? 18 : 20}px/1.5 ${SERIF}`, color: C.accent }}>
                What the romances say
            </div>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: narrow ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: narrow ? 0 : "0 40px", maxWidth: 1080 }}>
                {ICONOGRAPHY.map((p, i) => (
                    <li key={p.h} style={{ display: "grid", gridTemplateColumns: "32px minmax(0, 1fr)", gap: 10, padding: "20px 0", borderTop: `1px solid ${C.line}` }}>
                        <span aria-hidden style={{ font: `500 13px/1.9 ${SANS}`, color: C.muted, fontVariantNumeric: "tabular-nums" }}>{String(i + 1).padStart(2, "0")}</span>
                        <div>
                            <h3 style={{ margin: "0 0 6px", font: `700 17px/1.35 ${SANS}`, color: C.text }}>{p.h}</h3>
                            <p style={{ margin: 0, font: `400 15px/1.6 ${SANS}`, color: C.muted }}>{p.t}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ArthurianPrints() {
    const [ref, width] = useWidth()
    const narrow = width < 760
    const pad = narrow ? 20 : 48
    React.useEffect(() => {
        const id = "ar-fonts"
        if (document.getElementById(id)) return
        const l = document.createElement("link")
        l.id = id
        l.rel = "stylesheet"
        l.href = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap"
        document.head.appendChild(l)
    }, [])
    return (
        <div ref={ref} style={{ width: "100%", background: C.bg, color: C.text, overflowX: "clip" }}>
            <main style={{ maxWidth: 1180, margin: "0 auto", padding: `0 ${pad}px` }}>
                <header style={{ padding: narrow ? "28px 0 40px" : "40px 0 72px" }}>
                    <a href="/" style={{ font: `500 14px/1 ${SANS}`, color: C.muted, textDecoration: "none", letterSpacing: "0.04em" }}>
                        Nabil Rahman
                    </a>
                    <h1 style={{ margin: narrow ? "48px 0 12px" : "88px 0 16px", maxWidth: 1040, font: `500 ${narrow ? 46 : 76}px/0.98 ${SERIF}`, letterSpacing: "-0.01em" }}>
                        The Arthurian legends, <em style={{ fontStyle: "italic" }}>free to print</em>
                    </h1>
                    <div lang="cy" style={{ margin: "0 0 20px", font: `italic 500 ${narrow ? 24 : 28}px/1.4 ${SERIF}`, color: C.accent }}>
                        Y Brenin Arthur
                    </div>
                    <p style={{ margin: 0, maxWidth: 560, font: `400 ${narrow ? 17 : 19}px/1.55 ${SANS}`, color: C.muted }}>
                        Four paintings of the king, the enchanter and two knights of the Round Table, in the manner of the Pre-Raphaelites, each in five sizes, from a phone screen to a billboard. Pick the size closest to how big you’ll print it.
                    </p>
                    <div style={{ margin: narrow ? "28px 0 0" : "36px 0 0", maxWidth: 720, padding: narrow ? "18px 18px" : "22px 26px", background: C.surface, border: `1px solid ${C.line}`, borderLeft: `3px solid ${C.accent}`, borderRadius: 4 }}>
                        <p style={{ margin: "0 0 10px", font: `400 16px/1.6 ${SANS}`, color: C.text }}>
                            <strong style={{ fontWeight: 700 }}>Free for everyone.</strong> Download, print, frame, sell or share. No permission or credit needed. Public domain (<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="license" style={{ color: C.text }}>CC0</a>).
                        </p>
                        <p lang="cy" style={{ margin: 0, font: `400 15px/1.7 ${SANS}`, color: C.muted }}>
                            Am ddim i bawb. Lawrlwythwch, argraffwch, fframiwch, gwerthwch neu rhannwch. Does dim angen caniatâd na chydnabyddiaeth.
                        </p>
                    </div>
                    <a
                        href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`}
                        target="_blank"
                        rel="noopener"
                        style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 20, minHeight: 48, padding: "0 22px", borderRadius: 999, background: C.accent, color: "#fff", textDecoration: "none", font: `600 16px/1 ${SANS}` }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
                        </svg>
                        Share on WhatsApp
                    </a>
                    <ArtistNote narrow={narrow} />
                </header>
                {WORKS.map((w, i) => (
                    <WorkBlock key={w.slug} work={w} index={i} narrow={narrow} />
                ))}
                <IconographySection narrow={narrow} />
                <section aria-labelledby="guide" style={{ borderTop: `1px solid ${C.line}`, padding: narrow ? "40px 0 56px" : "72px 0 96px" }}>
                    <h2 id="guide" style={{ margin: "0 0 20px", font: `500 ${narrow ? 30 : 36}px/1.1 ${SERIF}` }}>
                        Choosing a size
                    </h2>
                    <div style={{ display: "grid", gridTemplateColumns: narrow ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: narrow ? 20 : 40, maxWidth: 1000 }}>
                        {[
                            ["Held in the hand", "Cards, photos and frames are seen from arm’s length, so they need about 300 pixels per inch. Use Photo print or Framed print."],
                            ["On a wall", "Posters are looked at from a few feet away; 150–200 pixels per inch is plenty. Use Poster for anything up to about 2 × 3 ft."],
                            ["Across a room or street", "Banners, murals and billboards are seen from far off and print at 15–50 pixels per inch. The largest file covers them; tell the printer it is a vertical design."],
                        ].map(([h, t]) => (
                            <div key={h}>
                                <div style={{ font: `700 16px/1.3 ${SANS}`, marginBottom: 6 }}>{h}</div>
                                <p style={{ margin: 0, font: `400 15px/1.55 ${SANS}`, color: C.muted }}>{t}</p>
                            </div>
                        ))}
                    </div>
                    <p style={{ margin: narrow ? "32px 0 0" : "48px 0 0", maxWidth: 640, font: `400 15px/1.55 ${SANS}`, color: C.muted }}>
                        All files are 3:4 portrait JPEGs. For a different shape, such as 4 × 6 or A-sizes, ask the printer to fit the image with a narrow border rather than crop it, so nothing at the edges gets cut off.
                    </p>
                    <p id="disclaimer" style={{ margin: narrow ? "28px 0 0" : "36px 0 0", maxWidth: 720, padding: narrow ? "16px 18px" : "18px 22px", border: `1px solid ${C.line}`, borderRadius: 4, font: `400 14px/1.6 ${SANS}`, color: C.muted }}>
                        <strong style={{ fontWeight: 700, color: C.text }}>Disclaimer.</strong> These Arthurian paintings are given away free for anyone to use. Nabil Rahman, as the artist and as the person whose likeness appears in them, is not responsible for how anyone uses, alters, prints, sells or shares them. No use of these images implies his endorsement of, or connection with, any person, product, organisation, cause or message. The CC0 dedication covers copyright only; it does not give anyone the right to use his name or likeness to suggest that he endorses or is involved with anything.
                    </p>
                </section>
            </main>
        </div>
    )
}

addPropertyControls(ArthurianPrints, {})
