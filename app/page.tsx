"use client";

import { useState, useEffect } from "react";

function FloatingHearts() {
  const [hearts, setHearts] = useState<
    { id: number; left: number; delay: number; duration: number; size: number }[]
  >([]);

  useEffect(() => {
    const newHearts = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 7,
      size: 16 + Math.random() * 24,
    }));
    setHearts(newHearts);
  }, []);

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
          {["💕", "💗", "💖", "💝", "🩷"][Math.floor(Math.random() * 5)]}
        </div>
      ))}
    </>
  );
}

export default function Home() {
  const [name, setName] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);

  const generateLink = () => {
    if (!name.trim()) return;

    // Encode the name in URL-safe base64 for a cleaner URL
    const encoded = btoa(encodeURIComponent(name.trim()))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${baseUrl}/valentine?to=${encoded}`;
    setGeneratedLink(link);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = generatedLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <FloatingHearts />

      <div className="valentine-card card-entrance">
        <div className="text-6xl mb-6">💝</div>

        <h1
          className="text-4xl md:text-5xl mb-4 text-pink-600"
          style={{ fontFamily: "var(--font-dancing), cursive" }}
        >
          Valentine Generator
        </h1>

        <p className="text-gray-600 mb-8 text-lg">
          Create a special Valentine&apos;s card for your loved one
        </p>

        <div className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter her name..."
            className="valentine-input"
            onKeyDown={(e) => e.key === "Enter" && generateLink()}
          />

          <button
            onClick={generateLink}
            disabled={!name.trim()}
            className="btn-generate"
          >
            Generate Valentine Link 💌
          </button>
        </div>

        {generatedLink && (
          <div className="mt-8 space-y-4">
            <p className="text-sm text-gray-500">Share this link with her:</p>
            <div className="link-box">{generatedLink}</div>
            <button onClick={copyToClipboard} className="btn-copy">
              {copied ? "Copied! 💖" : "Copy Link 📋"}
            </button>
          </div>
        )}

        <p className="mt-8 text-sm text-pink-400">
          Made with 💗 for your special someone
        </p>
      </div>
    </div>
  );
}
