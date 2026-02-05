"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function FloatingHearts({ count = 20 }: { count?: number }) {
  const [hearts, setHearts] = useState<
    { id: number; left: number; delay: number; duration: number; size: number; emoji: string }[]
  >([]);

  useEffect(() => {
    const emojis = ["💕", "💗", "💖", "💝", "🩷", "❤️", "💓", "💞"];
    const newHearts = Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 7,
      size: 16 + Math.random() * 24,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
    }));
    setHearts(newHearts);
  }, [count]);

  return (
    <>
      {hearts.map((heart) => (
        <div
          key={heart.id}
          className="floating-heart"
          style={{
            left: `${heart.left}%`,
            animationDelay: `${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
            fontSize: `${heart.size}px`,
          }}
        >
          {heart.emoji}
        </div>
      ))}
    </>
  );
}

function ValentineCardContent() {
  const searchParams = useSearchParams();
  const [name, setName] = useState("My Love");
  const [showThankYou, setShowThankYou] = useState(false);
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 });
  const [isNoButtonMoved, setIsNoButtonMoved] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const toParam = searchParams.get("to");
    if (toParam) {
      try {
        // Handle URL-safe base64
        const base64 = toParam.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = decodeURIComponent(atob(base64));
        setName(decoded);
      } catch {
        // If decoding fails, try treating it as plain text
        try {
          setName(decodeURIComponent(toParam));
        } catch {
          setName("My Love");
        }
      }
    }
  }, [searchParams]);

  // Start music on first interaction
  const startMusic = useCallback(() => {
    if (!audioStarted && audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => { });
      setAudioStarted(true);
    }
  }, [audioStarted]);

  useEffect(() => {
    const handleInteraction = () => startMusic();
    document.addEventListener("click", handleInteraction, { once: true });
    document.addEventListener("touchstart", handleInteraction, { once: true });
    return () => {
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("touchstart", handleInteraction);
    };
  }, [startMusic]);

  const moveNoButton = useCallback(() => {
    // Move enough to escape hover, but stay within card area
    const maxX = 120;
    const maxY = 80;

    let newX = (Math.random() - 0.5) * maxX * 2;
    let newY = (Math.random() - 0.5) * maxY * 2;

    // Ensure it always moves away from current position
    if (Math.abs(newX - noButtonPosition.x) < 60) {
      newX = newX > 0 ? newX + 80 : newX - 80;
    }
    if (Math.abs(newY - noButtonPosition.y) < 40) {
      newY = newY > 0 ? newY + 50 : newY - 50;
    }

    // Keep within card bounds
    newX = Math.max(-maxX, Math.min(maxX, newX));
    newY = Math.max(-maxY, Math.min(maxY, newY));

    setNoButtonPosition({ x: newX, y: newY });
    setIsNoButtonMoved(true);
  }, [noButtonPosition]);

  const handleYesClick = () => {
    setShowThankYou(true);
  };

  if (showThankYou) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <FloatingHearts count={30} />

        <audio ref={audioRef} loop>
          <source src="/music.mp3" type="audio/mpeg" />
        </audio>

        <div className="valentine-card thank-you-card card-entrance">
          <div className="text-5xl mb-4 pulse">💖</div>

          <h1
            className="text-5xl md:text-6xl mb-2 text-pink-700"
            style={{ fontFamily: "var(--font-dancing), cursive" }}
          >
            Yaaay!
          </h1>

          <p
            className="text-3xl text-pink-600 mb-4"
            style={{ fontFamily: "var(--font-dancing), cursive" }}
          >
            Thank you, {name}! 💕
          </p>

          <div className="my-4">
            <img
              src="https://media.giphy.com/media/l0HlGEX1ZORa0aIvu/giphy.gif"
              alt="Hearts"
              className="w-full max-w-xs mx-auto rounded-2xl"
              style={{ maxHeight: "180px", objectFit: "cover" }}
            />
          </div>

          <p className="text-lg text-pink-500 mb-2">
            You just made me the happiest person! 🥰
          </p>

          <p
            className="text-2xl text-pink-600 mt-2"
            style={{ fontFamily: "var(--font-dancing), cursive" }}
          >
            I love you to the moon and back! 🌙✨
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      onClick={startMusic}
    >
      <FloatingHearts />

      {/* Background music - add your own music.mp3 to public folder */}
      <audio ref={audioRef} loop>
        <source src="/music.mp3" type="audio/mpeg" />
      </audio>

      <div className="valentine-card card-entrance">
        <div className="text-5xl mb-4 pulse">💝</div>

        <h1
          className="text-5xl md:text-6xl mb-2 text-pink-600"
          style={{ fontFamily: "var(--font-dancing), cursive" }}
        >
          {name}
        </h1>

        <h2
          className="text-3xl md:text-4xl mb-4 text-pink-500"
          style={{ fontFamily: "var(--font-dancing), cursive" }}
        >
          Will You Be My Valentine? 💕
        </h2>

        <p className="text-lg text-pink-400 mb-6 leading-relaxed">
          You make my heart skip a beat every single day.
          <br />
          I can&apos;t imagine my life without you in it.
        </p>

        <div className="flex items-center justify-center gap-4 relative h-24">
          <button
            onClick={handleYesClick}
            className="btn-yes pulse"
          >
            Yes! 💖
          </button>

          <div
            className="p-6 -m-6"
            onMouseEnter={moveNoButton}
            onTouchStart={(e) => {
              e.preventDefault();
              moveNoButton();
            }}
            style={{
              transform: `translate(${noButtonPosition.x}px, ${noButtonPosition.y}px)`,
              transition: isNoButtonMoved ? "transform 0.15s ease-out" : "none",
            }}
          >
            <button
              ref={noButtonRef}
              onClick={moveNoButton}
              className="btn-no"
            >
              No
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function ValentinePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-pulse">💝</div>
      </div>
    }>
      <ValentineCardContent />
    </Suspense>
  );
}
