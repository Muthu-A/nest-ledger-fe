import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRealtime } from "../../context/RealtimeContext";
import useAuth from "../../hooks/useAuth";
import notificationSound from "../../assets/mixkit-correct-answer-tone-2870.wav";

function playOscillator() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 900;
    o.connect(g);
    g.connect(ctx.destination);
    g.gain.value = 0.0001;
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    o.start(now);
    g.gain.exponentialRampToValueAtTime(0.00001, now + 0.6);
    o.stop(now + 0.65);
  } catch (e) {
    // ignore audio errors
  }
}

function playBeep(audio: HTMLAudioElement | null) {
  if (audio) {
    try {
      audio.pause();
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          playOscillator();
        });
      }
      return;
    } catch (e) {
      // ignore audio playback errors
    }
  }

  playOscillator();
}

type ActivityStyleKey = "income" | "expense" | "budget" | "goal" | "default";

type ActivityRecord = {
  id?: string;
  _id?: string;
  type?: string;
  message?: string;
  title?: string;
  meta?: {
    type?: string;
    incomeId?: string;
    [key: string]: unknown;
  };
  actor?: { id?: string | number };
  actorId?: string | number;
  userId?: string | number;
  [key: string]: unknown;
};

const activityStyles: Record<ActivityStyleKey, { icon: string; color: string }> = {
  income: {
    icon: "💰",
    color: "#22c55e",
  },
  expense: {
    icon: "💸",
    color: "#ef4444",
  },
  budget: {
    icon: "📊",
    color: "#3b82f6",
  },
  goal: {
    icon: "🎯",
    color: "#f59e0b",
  },
  default: {
    icon: "🔔",
    color: "#6366f1",
  },
};

function getActivityStyleKey(activity: ActivityRecord | null | undefined): ActivityStyleKey {
  const type =
    activity?.meta?.type?.toLowerCase() ??
    activity?.type?.toLowerCase() ??
    "default";

  return type in activityStyles ? (type as ActivityStyleKey) : "default";
}

export default function ActivityToast({ soundEnabled }: { soundEnabled: boolean }) {
  const auth = useAuth();
  const { activities } = useRealtime();
  const { user } = auth;

  const seenRef = useRef(new Set<string>());
  const queueRef = useRef<ActivityRecord[]>([]);
  const [current, setCurrent] = useState<ActivityRecord | null>(null);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // removed unused seenPairRef

  const currentStyle = useMemo(() => activityStyles[getActivityStyleKey(current)], [current]);

  useEffect(() => {
    if (!soundEnabled) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(notificationSound);
      audioRef.current.volume = 0.7;
    }
  }, [soundEnabled]);

  function isPersistentActivity(activity: ActivityRecord) {
    const type =
      activity?.meta?.type?.toLowerCase() ||
      activity?.type?.toLowerCase() ||
      "";
    return (
      type === "member-removed" ||
      String(activity?.message ?? "").toLowerCase().includes("removed")
    );
  }

  function handlePersistentActivity(activity: ActivityRecord) {
    // Keep the notification visible until the user closes it.
    // Do not redirect to login or log the user out here.
    console.log('[ActivityToast] persistent activity shown', activity);
  }

  useEffect(() => {
    if (!activities || activities.length === 0) return;
    const currentUserId = user?.id;
    // enqueue new activities in order; handle items without `id` by using a fingerprint
    for (const a of activities) {
      const type =
        a?.meta?.type?.toLowerCase() ||
        a?.type?.toLowerCase() ||
        "";
      // skip activities created by the current user, except join-family events
      const actorId = a?.actor?.id ?? a?.actorId ?? a?.userId ?? null;
      if (
        actorId &&
        currentUserId &&
        String(actorId) === String(currentUserId) &&
        type !== "user-joined-family"
      )
        continue;
      try {
        const fingerprint = JSON.stringify(a);
        if (!seenRef.current.has(fingerprint)) {
          seenRef.current.add(fingerprint);
          queueRef.current.push(a);
        }
      } catch (e) {
        // fallback: if serialization fails, attempt to use message/meta keys
        const key =
          a?.id ??
          a?._id ??
          a?.meta?.incomeId ??
          a?.message ??
          String(Math.random());
        if (!seenRef.current.has(key)) {
          seenRef.current.add(key);
          queueRef.current.push(a);
        }
      }
    }

    // if nothing is showing, start next
    if (!current && queueRef.current.length > 0) {
      showNext();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activities]);

  function showNext() {
    const next = queueRef.current.shift();
    if (!next) {
      setCurrent(null);
      return;
    }
    setCurrent(next);
    const persistent = isPersistentActivity(next);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // play notification sound
    playBeep(audioRef.current);
    if (persistent) {
      handlePersistentActivity(next);
      return;
    }
    // auto-hide after 8500ms (3 seconds longer than before)
    timerRef.current = window.setTimeout(() => {
      setCurrent(null);
      timerRef.current = null;
      // show further items after brief gap
      setTimeout(() => {
        if (queueRef.current.length > 0) showNext();
      }, 150);
    }, 8500);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!current) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 18,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1600,
      }}
    >
      <div
        style={{
          minWidth: 320,
          maxWidth: 720,
          background: "rgba(20,20,20,0.96)",
          color: "#fff",
          padding: "12px 16px",
          borderRadius: 8,
          boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
          display: "flex",
          gap: 12,
          alignItems: "center",
          fontSize: 14,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            background: currentStyle.color + "22",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
          }}
        >
          <span style={{ color: currentStyle.color }}>{currentStyle.icon}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600 }}>
            {current?.message ?? current?.title ?? "Activity"}
          </div>
          {current?.meta?.type && (
            <div style={{ opacity: 0.85, marginTop: 6, fontSize: 13 }}>
              {current?.meta?.type && current.meta.type.replace(/\b\w/g, (c: string) => c.toUpperCase())}
            </div>
          )}
        </div>

        <button
          aria-label="Dismiss activity"
          onClick={() => {
            if (timerRef.current) clearTimeout(timerRef.current);
            setCurrent(null);
            setTimeout(() => {
              if (queueRef.current.length > 0) showNext();
            }, 150);
          }}
          style={{
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.8)",
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
