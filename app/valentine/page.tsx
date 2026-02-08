"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { importKeyFromBase64, decryptImage } from "@/lib/crypto";

interface CustomMessages {
  question: string;
  subtext: string;
  thankYouHeading: string;
  thankYouMessage1: string;
  thankYouMessage2: string;
}

const defaultMessages: CustomMessages = {
  question: "Will You Be My Valentine? 💕",
  subtext: "You make my heart skip a beat every single day.\nI can't imagine my life without you in it.",
  thankYouHeading: "Yaaay!",
  thankYouMessage1: "You just made me the happiest person! 🥰",
  thankYouMessage2: "I love you to the moon and back! 🌙✨",
};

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
  const [messages, setMessages] = useState<CustomMessages>(defaultMessages);
  const [showThankYou, setShowThankYou] = useState(false);
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 });
  const [isNoButtonMoved, setIsNoButtonMoved] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const lastMoveTime = useRef(0);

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

    // Parse custom messages if present
    const messagesParam = searchParams.get("m");
    if (messagesParam) {
      try {
        const base64 = messagesParam.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = decodeURIComponent(atob(base64));
        const parsed = JSON.parse(decoded) as CustomMessages;
        setMessages({
          question: parsed.question || defaultMessages.question,
          subtext: parsed.subtext || defaultMessages.subtext,
          thankYouHeading: parsed.thankYouHeading || defaultMessages.thankYouHeading,
          thankYouMessage1: parsed.thankYouMessage1 || defaultMessages.thankYouMessage1,
          thankYouMessage2: parsed.thankYouMessage2 || defaultMessages.thankYouMessage2,
        });
      } catch {
        // If decoding fails, use defaults
        setMessages(defaultMessages);
      }
    }

    // Fetch and decrypt custom image if present
    const imgParam = searchParams.get("img");
    const encryptionKey = typeof window !== "undefined" ? window.location.hash.slice(1) : "";

    if (imgParam && encryptionKey) {
      setImageLoading(true);

      (async () => {
        try {
          // Fetch encrypted image
          const response = await fetch(`/api/image/${imgParam}`);
          if (!response.ok) {
            throw new Error("Image not found");
          }

          const encryptedData = await response.arrayBuffer();

          // Import key and decrypt
          const key = await importKeyFromBase64(encryptionKey);
          const decryptedData = await decryptImage(encryptedData, key);

          // Create object URL from decrypted data
          const blob = new Blob([decryptedData]);
          const objectUrl = URL.createObjectURL(blob);
          setCustomImage(objectUrl);
        } catch (error) {
          console.error("Failed to load custom image:", error);
          // Fall back to default GIF
        } finally {
          setImageLoading(false);
        }
      })();
    }
  }, [searchParams]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (customImage) {
        URL.revokeObjectURL(customImage);
      }
    };
  }, [customImage]);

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

  // Track mouse and move button away when it gets close
  useEffect(() => {
    const DETECTION_RANGE = 150;
    const JUMP_DISTANCE = 175;
    const THROTTLE_MS = 100;

    const handleMouseMove = (e: MouseEvent) => {
      if (!noButtonRef.current || showThankYou) return;

      // Throttle to prevent too many updates
      const now = Date.now();
      if (now - lastMoveTime.current < THROTTLE_MS) return;

      const button = noButtonRef.current.getBoundingClientRect();
      const buttonCenterX = button.left + button.width / 2;
      const buttonCenterY = button.top + button.height / 2;

      const mouseX = e.clientX;
      const mouseY = e.clientY;

      // Calculate distance from mouse to button center
      const dx = buttonCenterX - mouseX;
      const dy = buttonCenterY - mouseY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If mouse is within detection range, move button away
      if (distance < DETECTION_RANGE) {
        lastMoveTime.current = now;

        // Normalize the direction vector (from mouse to button)
        const length = Math.sqrt(dx * dx + dy * dy) || 1;
        const dirX = dx / length;
        const dirY = dy / length;

        // Add some randomness to make it less predictable
        const randomAngle = (Math.random() - 0.5) * 0.8;
        const cos = Math.cos(randomAngle);
        const sin = Math.sin(randomAngle);
        const newDirX = dirX * cos - dirY * sin;
        const newDirY = dirX * sin + dirY * cos;

        // Calculate new position (move away from mouse)
        const jumpDist = JUMP_DISTANCE + Math.random() * 50;
        let newX = noButtonPosition.x + newDirX * jumpDist;
        let newY = noButtonPosition.y + newDirY * jumpDist;

        // Keep within viewport with padding
        const padding = 80;
        const maxX = (window.innerWidth / 2) - padding;
        const maxY = (window.innerHeight / 2) - padding;

        newX = Math.max(-maxX, Math.min(maxX, newX));
        newY = Math.max(-maxY, Math.min(maxY, newY));

        setNoButtonPosition({ x: newX, y: newY });
        setIsNoButtonMoved(true);
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, [noButtonPosition, showThankYou]);

  const moveNoButton = useCallback(() => {
    // Fallback for touch/click - move in random direction away
    const angle = Math.random() * Math.PI * 2;
    const jumpDist = 175 + Math.random() * 50;

    let newX = noButtonPosition.x + Math.cos(angle) * jumpDist;
    let newY = noButtonPosition.y + Math.sin(angle) * jumpDist;

    // Keep within viewport
    const padding = 80;
    const maxX = (window.innerWidth / 2) - padding;
    const maxY = (window.innerHeight / 2) - padding;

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
      <div className="min-h-screen flex items-center justify-center px-2 py-4 sm:p-4 relative overflow-hidden">
        <FloatingHearts count={30} />

        <audio ref={audioRef} loop>
          <source src="/music.mp3" type="audio/mpeg" />
        </audio>

        <div className="valentine-card thank-you-card card-entrance">
          <div className="text-4xl sm:text-5xl mb-3 sm:mb-4 pulse">💖</div>

          <h1
            className="text-4xl sm:text-5xl md:text-6xl mb-2 text-pink-700 break-words"
            style={{ fontFamily: "var(--font-dancing), cursive" }}
          >
            {messages.thankYouHeading}
          </h1>

          <p
            className="text-xl sm:text-2xl md:text-3xl text-pink-600 mb-3 sm:mb-4 break-words"
            style={{ fontFamily: "var(--font-dancing), cursive" }}
          >
            Thank you, {name}! 💕
          </p>

          <div className="my-3 sm:my-4">
            {imageLoading ? (
              <div
                className="image-skeleton w-full max-w-xs mx-auto"
                style={{ height: "180px" }}
              />
            ) : (
              <img
                src={customImage || "https://media.giphy.com/media/l0HlGEX1ZORa0aIvu/giphy.gif"}
                alt="Hearts"
                className="w-full max-w-xs mx-auto rounded-2xl"
                style={{ maxHeight: "180px", objectFit: "cover" }}
              />
            )}
          </div>

          <p className="text-base sm:text-lg text-pink-500 mb-2 break-words">
            {messages.thankYouMessage1}
          </p>

          <p
            className="text-xl sm:text-2xl text-pink-600 mt-2 break-words"
            style={{ fontFamily: "var(--font-dancing), cursive" }}
          >
            {messages.thankYouMessage2}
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
        <div className="text-4xl sm:text-5xl mb-3 sm:mb-4 pulse">💝</div>

        <h1
          className="text-4xl sm:text-5xl md:text-6xl mb-2 text-pink-600 break-words"
          style={{ fontFamily: "var(--font-dancing), cursive" }}
        >
          {name}
        </h1>

        <h2
          className="text-2xl sm:text-3xl md:text-4xl mb-3 sm:mb-4 text-pink-500 break-words"
          style={{ fontFamily: "var(--font-dancing), cursive" }}
        >
          {messages.question}
        </h2>

        <p className="text-base sm:text-lg text-pink-400 mb-4 sm:mb-6 leading-relaxed whitespace-pre-line break-words">
          {messages.subtext}
        </p>

        <div className="flex items-center justify-center gap-3 sm:gap-4 relative h-20 sm:h-24">
          <button
            onClick={handleYesClick}
            className="btn-yes pulse"
          >
            Yes! 💖
          </button>

          <div
            onTouchStart={(e) => {
              e.preventDefault();
              moveNoButton();
            }}
            style={{
              transform: `translate(${noButtonPosition.x}px, ${noButtonPosition.y}px)`,
              transition: isNoButtonMoved ? "transform 0.12s ease-out" : "none",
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
