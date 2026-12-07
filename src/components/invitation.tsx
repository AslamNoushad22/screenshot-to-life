import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowDown, ArrowUpRight, CalendarDays, Clock3, Download, MapPin, MessageCircle, MoveRight, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { announcement, bismillah, coupleNames, createCalendar, dua, event, getCountdown, whatsappUrl } from "@/lib/event";
import { ARCH_VIDEO, announcementReveal, archMatrix3d, videoBox } from "@/lib/arch-tracking";
import damaskAsset from "@/assets/opening-damask.webp.asset.json";
import cardAsset from "@/assets/opening-card.webp.asset.json";
import threadAsset from "@/assets/royal-ivory-thread.webp.asset.json";
import archAsset from "@/assets/royal-ivory-arch.webp.asset.json";

const thread = threadAsset.url;
const arch = archAsset.url;

function FineDivider() {
  return <div className="fine-divider" aria-hidden="true"><span /></div>;
}

function StationeryCorners() {
  return <>{(["tl", "tr", "br", "bl"] as const).map(corner => <svg key={corner} className={`stationery-corner corner-${corner}`} viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 L30 14 L42 12 L40 24 L44 34 L32 36 L24 44 L16 36 L4 34 L8 24 L6 12 L18 14 Z M24 4 L24 44 M6 12 L42 36 M42 12 L6 36 M4 24 H44" /><path d="M24 13 L35 24 L24 35 L13 24 Z" /></svg>)}</>;
}

function ArchComposition() {
  return <div className="arch-composition" aria-label="Arch invitation composition">
      <div className="arch-blessing">
        <p className="blessing-line">{bismillah}</p>
      </div>
      <div className="arch-names">
        <h2>{event.bride}</h2>
        <p>&amp;</p>
        <h2>{event.groom}</h2>
      </div>
      <div className="arch-venue-block"><FineDivider /><p className="arch-venue">{event.venue}<br /><span>{event.location}</span></p></div>
      <div className="arch-dua">
        <p className="blessing-line">{dua}</p>
      </div>
  </div>;
}

function AnnouncementText() {
  return <div className="arch-announcement-text">
    <p className="announcement-blessing">{announcement.blessing}</p>
    <div className="announcement-names">
      <p>{event.bride}</p>
      <p className="announcement-ampersand">&amp;</p>
      <p>{event.groom}</p>
    </div>
    <p className="announcement-invitation">{announcement.invitation}</p>
  </div>;
}

// The announcement printed on the video's own ivory paper: two layers in the video's pixel
// space (a pale raised edge, then the gold ink multiplied into the footage) that the intro
// moves with the tracked paper on every video frame.
function ArchAnnouncement({ highlightRef, inkRef }: { highlightRef: RefObject<HTMLDivElement | null>; inkRef: RefObject<HTMLDivElement | null> }) {
  return <>
    <div className="arch-announcement arch-announcement-highlight" ref={highlightRef} aria-hidden="true"><AnnouncementText /></div>
    <div className="arch-announcement arch-announcement-ink" ref={inkRef}><AnnouncementText /></div>
  </>;
}

// The move from the card into the film. The card's clear paper sits inside these fractions of
// the card picture; the camera pushes in until that paper alone covers the screen.
const CARD_PAPER = { centerY: 0.5275, halfWidth: 0.33, halfHeight: 0.3 };
const APPROACH_MS = 1100;
const DISSOLVE_MS = 1200;
const FILM_WAIT_MS = 4500;

// While `leaving`, the opening screen stays on top of the intro as the camera approaches the
// card; once the paper fills the screen and the film is moving (`filmReady`), it dissolves away.
export function OpeningScreen({ onOpen, leaving = false, filmReady = false, onGone }: { onOpen: () => void; leaving?: boolean; filmReady?: boolean; onGone?: () => void }) {
  const rootRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  const [overdue, setOverdue] = useState(false);
  const dissolving = leaving && covered && (filmReady || overdue);

  useEffect(() => {
    if (!leaving) return;
    const coverTimer = window.setTimeout(() => setCovered(true), APPROACH_MS);
    const overdueTimer = window.setTimeout(() => setOverdue(true), FILM_WAIT_MS);
    return () => { window.clearTimeout(coverTimer); window.clearTimeout(overdueTimer); };
  }, [leaving]);

  useEffect(() => {
    if (!dissolving) return;
    const goneTimer = window.setTimeout(() => onGone?.(), DISSOLVE_MS);
    return () => window.clearTimeout(goneTimer);
  }, [dissolving, onGone]);

  const handleOpen = () => {
    const root = rootRef.current;
    const card = cardRef.current?.getBoundingClientRect();
    if (root && card && card.width > 0 && card.height > 0) {
      const originX = card.left + card.width / 2;
      const originY = card.top + card.height * CARD_PAPER.centerY;
      const reachX = Math.max(originX, window.innerWidth - originX);
      const reachY = Math.max(originY, window.innerHeight - originY);
      const cover = Math.max(reachX / (card.width * CARD_PAPER.halfWidth), reachY / (card.height * CARD_PAPER.halfHeight));
      root.style.setProperty("--approach-scale", (Math.max(cover, 1.4) * 1.25).toFixed(3));
    }
    onOpen();
  };

  return (
    <main ref={rootRef} className={`opening${leaving ? " is-leaving" : ""}${dissolving ? " is-dissolving" : ""}`} inert={leaving} aria-hidden={leaving ? true : undefined}>
      <img className="opening-background" src={damaskAsset.url} width={1536} height={1024} alt="" fetchPriority="high" />
      <div className="opening-card" ref={cardRef}>
        <img className="opening-card-paper" src={cardAsset.url} width={1024} height={1536} alt="" fetchPriority="high" />
        <div className="opening-content">
          <div className="opening-heading">
            <p className="opening-eyebrow">A SPECIAL INVITATION</p>
            <p className="opening-message">You are warmly invited to celebrate<br />a beautiful beginning</p>
          </div>
          <FineDivider />
          <h1 className="opening-names">
            <span>{event.bride}</span>
            <span className="ampersand">&amp;</span>
            <span>{event.groom}</span>
          </h1>
          <p className="opening-date">{event.dateLabel}</p>
          <Button variant="invitation" onClick={handleOpen}>OPEN INVITATION <MoveRight aria-hidden="true" /></Button>
        </div>
      </div>
      <div className="opening-film" aria-hidden="true" />
    </main>
  );
}

// Supply an optimized, silent MP4 here when a genuine cinematic video is available.
// Until then, real photographic scenes use restrained camera and lighting transitions.
export function CinematicIntro({ onComplete, videoSrc, onVisible }: { onComplete: () => void; videoSrc?: string; onVisible?: () => void }) {
  const [scene, setScene] = useState<"thread" | "arch">("thread");
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoStage, setVideoStage] = useState<"playing" | "holding" | "fading">("playing");
  const skipRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoStartedRef = useRef(false);
  const highlightRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const usingVideo = Boolean(videoSrc && !videoFailed);

  // Tell the opening screen it can lift: the film is moving, or the photographic fallback is up.
  useEffect(() => {
    if (!usingVideo) onVisible?.();
  }, [usingVideo, onVisible]);

  const handleVideoEnded = () => {
    setVideoStage((current) => (current === "playing" ? "holding" : current));
  };

  useEffect(() => {
    skipRef.current?.focus();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }
    if (usingVideo) {
      if (videoStage !== "playing") return;
      const playPromise = videoRef.current?.play?.();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          const name = err && typeof err === "object" && "name" in err ? (err as { name?: string }).name : undefined;
          if (name !== "AbortError") setVideoFailed(true);
        });
      }
      const safetyTimer = window.setTimeout(() => {
        if (videoStartedRef.current) {
          handleVideoEnded();
        } else {
          setVideoFailed(true);
        }
      }, 22000);
      return () => window.clearTimeout(safetyTimer);
    }
    const sceneTimer = window.setTimeout(() => setScene("arch"), 4500);
    const endTimer = window.setTimeout(onComplete, 15200);
    return () => { window.clearTimeout(sceneTimer); window.clearTimeout(endTimer); };
  }, [onComplete, usingVideo, videoStage]);

  useEffect(() => {
    if (!usingVideo || videoStage === "playing") return;
    let cancelled = false;
    let holdTimer: number | undefined;
    let fadeTimer: number | undefined;

    if (videoStage === "holding") {
      const fontsReady = typeof document !== "undefined" && "fonts" in document && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
      const holdPromise = new Promise<void>((resolve) => {
        holdTimer = window.setTimeout(resolve, 200);
      });

      Promise.all([fontsReady, holdPromise]).then(() => {
        if (!cancelled) setVideoStage("fading");
      });
    } else if (videoStage === "fading") {
      fadeTimer = window.setTimeout(() => {
        if (!cancelled) onComplete();
      }, 750);
    }

    return () => {
      cancelled = true;
      if (holdTimer !== undefined) window.clearTimeout(holdTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
    };
  }, [onComplete, usingVideo, videoStage]);

  // Keep the announcement locked to the paper: on every video frame, read the video clock and
  // apply the tracked perspective for that moment. No timers, so buffering cannot cause drift.
  useEffect(() => {
    if (!usingVideo) return;
    const video = videoRef.current;
    if (!video) return;
    type FrameVideo = HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };
    const frameVideo = video as FrameVideo;
    let frameId: number | undefined;
    let rafId: number | undefined;
    let lastTime = 0;

    const draw = (time: number) => {
      lastTime = time;
      const fit = window.getComputedStyle(video).objectFit;
      const box = videoBox(video.clientWidth, video.clientHeight, fit);
      const transform = archMatrix3d(time, box);
      const reveal = announcementReveal(time).toFixed(4);
      for (const layer of [highlightRef.current, inkRef.current]) {
        if (!layer) continue;
        layer.style.transform = transform;
        layer.style.setProperty("--reveal", reveal);
      }
    };
    const currentTime = () => (video.ended ? ARCH_VIDEO.duration : video.currentTime || 0);
    const onFrame = (_now: number, meta: { mediaTime: number }) => {
      draw(video.ended ? ARCH_VIDEO.duration : meta.mediaTime);
      frameId = frameVideo.requestVideoFrameCallback?.(onFrame);
    };
    const onTick = () => {
      draw(currentTime());
      rafId = window.requestAnimationFrame(onTick);
    };
    const redraw = () => draw(Math.max(lastTime, currentTime()));

    draw(currentTime());
    if (frameVideo.requestVideoFrameCallback) frameId = frameVideo.requestVideoFrameCallback(onFrame);
    else rafId = window.requestAnimationFrame(onTick);
    video.addEventListener("ended", redraw);
    window.addEventListener("resize", redraw);
    return () => {
      if (frameId !== undefined) frameVideo.cancelVideoFrameCallback?.(frameId);
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      video.removeEventListener("ended", redraw);
      window.removeEventListener("resize", redraw);
    };
  }, [usingVideo]);

  const introClass = usingVideo
    ? `intro video-intro${videoStage === "fading" ? " video-handoff" : ""}`
    : "intro arch-intro";

  return (
    <div className={introClass} role="dialog" aria-modal="true" aria-label="Opening your invitation">
      {usingVideo ? (
        <>
        <video
          ref={videoRef}
          src={videoSrc}
          poster={thread}
          autoPlay
          muted
          playsInline
          preload="auto"
          onPlaying={() => {
            videoStartedRef.current = true;
            onVisible?.();
          }}
          onEnded={handleVideoEnded}
          onError={() => setVideoFailed(true)}
        />
        <ArchAnnouncement highlightRef={highlightRef} inkRef={inkRef} />
        </>
      ) : (
        <>
          <img className="intro-image thread-scene" src={thread} width={1024} height={1536} alt="Champagne-gold thread across ivory silk and embossed cotton paper" onError={onComplete} />
          <svg className="moving-thread" viewBox="0 0 400 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M80 1000 C20 830 320 760 200 600 S80 380 200 230 S250 80 200 0" /></svg>
          <div className="arch-camera-stage">
            <div className="architectural-invitation">
              <img className="arch-paper-scene" src={arch} width={1024} height={1536} alt="Champagne-brass Islamic arch around embossed ivory cotton paper, surrounded by satin folds and warm natural sunlight" onError={onComplete} />
              <ArchComposition />
            </div>
          </div>
          <div className="intro-vignette" />
          {scene === "thread" && <div className="intro-caption">A golden thread. A beautiful beginning.</div>}
        </>
      )}
      <div className="intro-skip"><Button variant="invitation" ref={skipRef} onClick={onComplete}>Skip Intro <SkipForward aria-hidden="true" /></Button></div>
    </div>
  );
}

export function InvitationLetter() {
  return (
    <section className="letter-section" id="invitation" aria-label="Your formal invitation">
      <article className="letter">
        <StationeryCorners />
        <p className="blessing-line">{bismillah}</p>
        <p className="letter-intro">With the blessings of the Almighty,<br />and with immense joy and gratitude,</p>
        <p className="families-label">Together with their families,</p>
        <div className="couple-frame">
        <svg className="letter-arch" viewBox="0 0 600 500" preserveAspectRatio="none" aria-hidden="true"><path d="M2 498 V133 C2 88 100 78 155 59 S260 30 300 2 C340 30 390 40 445 59 S598 88 598 133 V498" /></svg>
        <h2 className="letter-name">{event.bride}</h2>
        <p className="parent-line">Daughter of {event.brideParents}</p>
        <p className="letter-and">and</p>
        <h2 className="letter-name">{event.groom}</h2>
        <p className="parent-line">Son of {event.groomParents}</p>
        </div>
        <p className="letter-request">Request the pleasure of your presence and blessings at their Nikah ceremony.</p>
        <FineDivider />
        <p className="letter-date">{event.dateLabel}</p>
        <p className="letter-time">Nikah Ceremony — {event.timeLabel}<br />{event.hoursLabel.replace("–", " – ")}</p>
        <p className="letter-venue">{event.venue}, {event.location}</p>
        <FineDivider />
        <p className="letter-note">Your presence and duas will make this occasion even more meaningful.</p>
        <p className="letter-regards">With love and regards,</p>
        <p className="compliments">{event.compliments}</p>
      </article>
    </section>
  );
}

export function Countdown() {
  const [time, setTime] = useState<ReturnType<typeof getCountdown> | null>(null);
  useEffect(() => {
    const update = () => setTime(getCountdown(Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <section className="countdown-section" aria-label="Countdown to the Nikah">
      <p className="section-label">A BEAUTIFUL BEGINNING</p>
      <h2 className="section-title">{time?.status === "started" ? "The celebration has begun" : time?.status === "ended" ? "A beginning to cherish" : "Counting the moments"}</h2>
      {(!time || time.status === "upcoming") && <div className="countdown-grid" role="timer" aria-label="Time until the Nikah">
        {(["days", "hours", "minutes", "seconds"] as const).map(unit => <div className="countdown-unit" key={unit}><span className="countdown-number">{time ? String(time[unit]).padStart(2, "0") : "—"}</span><span className="countdown-label">{unit.toUpperCase()}</span></div>)}
      </div>}
      <p className="countdown-date">{event.dateLabel} · {event.timeLabel}<br />{event.timezone} · Indian Standard Time</p>
    </section>
  );
}

export function EventDetails() {
  return (
    <section className="details-section" id="celebration">
      <div className="details-inner">
        <div>
          <p className="section-label">THE CELEBRATION</p>
          <h2 className="section-title">A day to remember</h2>
          <div className="event-row"><CalendarDays aria-hidden="true" /><div><h3>{event.dateLabel}</h3><p>A joyful gathering with family and loved ones</p></div></div>
          <div className="event-row"><Clock3 aria-hidden="true" /><div><h3>Nikah Ceremony — {event.timeLabel}</h3><p>Event hours — {event.hoursLabel}<br />Indian Standard Time</p></div></div>
        </div>
        <VenueMap />
      </div>
    </section>
  );
}

function VenueMap() {
  return (
    <div className="venue-panel" id="venue">
      <p className="section-label">THE VENUE</p>
      <MapPin className="venue-mark" aria-hidden="true" />
      <h2 className="venue-name">{event.venue}</h2>
      <p className="venue-location">{event.location}</p>
      <Button variant="champagne" asChild><a href={event.mapsUrl} target="_blank" rel="noopener noreferrer">Get Directions <ArrowUpRight aria-hidden="true" /></a></Button>
      <a className="map-fallback" href={event.mapsUrl} target="_blank" rel="noopener noreferrer">View location on Google Maps</a>
    </div>
  );
}

function CalendarButton() {
  function download() {
    const url = URL.createObjectURL(new Blob([createCalendar()], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "fathima-rinsha-anjoom-irshad-nikah.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <Button variant="editorial" onClick={download}><Download aria-hidden="true" /> Add to Calendar</Button>;
}

function WhatsAppShare() {
  const [href, setHref] = useState<string>();
  useEffect(() => { setHref(whatsappUrl(window.location.href.split("#")[0] ?? window.location.href)); }, []);
  return <Button variant="editorial" asChild><a href={href} aria-disabled={!href} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /> Share on WhatsApp</a></Button>;
}

export function InvitationActions() {
  return <section className="actions-section"><p className="section-label">WITH YOU, IT MEANS MORE</p><h2 className="section-title">Keep the date close</h2><div className="action-buttons"><CalendarButton /><WhatsAppShare /></div></section>;
}

export function DuaSection() {
  return <footer className="dua-section"><p className="dua-translation">{dua}</p><FineDivider /><p className="closing-names">{coupleNames}</p><p className="closing-date">{event.dateLabel}</p><Button variant="link" asChild className="mt-6"><a href="#invitation" aria-label="Return to the invitation"><ArrowDown className="rotate-180" aria-hidden="true" /></a></Button></footer>;
}