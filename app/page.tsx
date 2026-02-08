"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  generateEncryptionKey,
  exportKeyToBase64,
  encryptImage,
} from "@/lib/crypto";
import { isUploadError, type UploadResult } from "@/types/image";

interface MessagePreset {
  question: string;
  subtext: string;
  thankYouHeading: string;
  thankYouMessage1: string;
  thankYouMessage2: string;
}

const presets: Record<string, MessagePreset> = {
  romantic: {
    question: "Will You Be My Valentine? 💕",
    subtext: "You make my heart skip a beat every single day.\nI can't imagine my life without you in it.",
    thankYouHeading: "Yaaay!",
    thankYouMessage1: "You just made me the happiest person! 🥰",
    thankYouMessage2: "I love you to the moon and back! 🌙✨",
  },
  funny: {
    question: "Be My Valentine... Or Else! 😜",
    subtext: "I promise I'll share my snacks with you.\nMost of the time. Okay, sometimes.",
    thankYouHeading: "Woohoo!",
    thankYouMessage1: "I knew you couldn't resist my charm! 😎",
    thankYouMessage2: "Now let's go get some pizza! 🍕💕",
  },
  friendly: {
    question: "Will You Be My Valentine? 🌸",
    subtext: "You're such an amazing person and I'm so grateful to have you in my life.",
    thankYouHeading: "Awesome!",
    thankYouMessage1: "You're the best! Thanks for being you! 🎉",
    thankYouMessage2: "Here's to our wonderful friendship! 💖",
  },
};

const defaultMessages = presets.romantic;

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
  const [showCustomize, setShowCustomize] = useState(false);
  const [messages, setMessages] = useState<MessagePreset>(defaultMessages);

  // Image upload state
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyPreset = (presetName: string) => {
    if (presets[presetName]) {
      setMessages(presets[presetName]);
    }
  };

  const isDefaultMessages = () => {
    return (
      messages.question === defaultMessages.question &&
      messages.subtext === defaultMessages.subtext &&
      messages.thankYouHeading === defaultMessages.thankYouHeading &&
      messages.thankYouMessage1 === defaultMessages.thankYouMessage1 &&
      messages.thankYouMessage2 === defaultMessages.thankYouMessage2
    );
  };

  // Image handling functions
  const handleImageSelect = useCallback((file: File) => {
    setUploadError(null);

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file.");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be less than 5MB.");
      return;
    }

    setSelectedImage(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleImageSelect(file);
    },
    [handleImageSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeImage = useCallback(() => {
    setSelectedImage(null);
    setImagePreview(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const generateLink = async () => {
    if (!name.trim()) return;

    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

    // Encode the name
    const encodedName = btoa(encodeURIComponent(name.trim()))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");

    let imageParam = "";
    let keyFragment = "";

    // Handle image upload if selected
    if (selectedImage) {
      setIsUploading(true);
      setUploadError(null);

      try {
        // Generate encryption key
        const key = await generateEncryptionKey();
        const keyBase64 = await exportKeyToBase64(key);

        // Encrypt the image
        const encryptedData = await encryptImage(selectedImage, key);

        // Upload encrypted data
        const response = await fetch("/api/image/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
          },
          body: encryptedData,
        });

        const result: UploadResult = await response.json();

        if (isUploadError(result)) {
          setUploadError(result.error);
          setIsUploading(false);
          return;
        }

        imageParam = `&img=${result.imageId}`;
        keyFragment = `#${keyBase64}`;
      } catch (error) {
        console.error("Upload failed:", error);
        setUploadError("Failed to upload image. Please try again.");
        setIsUploading(false);
        return;
      }

      setIsUploading(false);
    }

    // Build URL
    let url = `${baseUrl}/valentine?to=${encodedName}`;

    // Add custom messages if not default
    if (!isDefaultMessages()) {
      const messagesJson = JSON.stringify(messages);
      const encodedMessages = btoa(encodeURIComponent(messagesJson))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=/g, "");
      url += `&m=${encodedMessages}`;
    }

    // Add image param and key fragment
    url += imageParam + keyFragment;

    setGeneratedLink(url);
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
    <div className="min-h-screen flex items-center justify-center px-2 py-4 sm:p-4 relative overflow-hidden">
      <FloatingHearts />

      <div className="valentine-card card-entrance">
        <div className="text-5xl sm:text-6xl mb-4 sm:mb-6">💝</div>

        <h1
          className="text-3xl sm:text-4xl md:text-5xl mb-3 sm:mb-4 text-pink-600"
          style={{ fontFamily: "var(--font-dancing), cursive" }}
        >
          Valentine Generator
        </h1>

        <p className="text-gray-600 mb-6 sm:mb-8 text-base sm:text-lg">
          Create a special Valentine&apos;s card for your loved one
        </p>

        <div className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter their name..."
            className="valentine-input"
            onKeyDown={(e) => e.key === "Enter" && !isUploading && generateLink()}
          />

          {/* Image Upload Zone */}
          <div
            className={`image-upload-zone ${isDragging ? "dragging" : ""} ${
              imagePreview ? "has-image" : ""
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageSelect(file);
              }}
            />

            {imagePreview ? (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
                <button
                  type="button"
                  className="image-preview-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage();
                  }}
                >
                  ×
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-3xl">📷</div>
                <p className="text-pink-500 font-medium">
                  Add a custom image (optional)
                </p>
                <p className="text-sm text-gray-400">
                  Drag & drop or click to select • Max 5MB
                </p>
              </div>
            )}
          </div>

          {uploadError && (
            <p className="text-red-500 text-sm">{uploadError}</p>
          )}

          {isUploading && (
            <div className="upload-progress">
              <div
                className="upload-progress-bar"
                style={{ width: "100%", animation: "shimmer 1s infinite" }}
              />
            </div>
          )}

          {/* Collapsible Customize Section */}
          <div className="w-full">
            <button
              type="button"
              onClick={() => setShowCustomize(!showCustomize)}
              className="w-full flex items-center justify-center gap-2 text-pink-500 hover:text-pink-600 transition-colors py-2"
            >
              <span>{showCustomize ? "▼" : "▶"}</span>
              <span>Customize Messages</span>
            </button>

            {showCustomize && (
              <div className="mt-4 space-y-4 p-4 bg-pink-50 rounded-xl border border-pink-200">
                {/* Preset Buttons */}
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="text-sm text-gray-500 w-full text-center mb-1">Quick presets:</span>
                  <button
                    type="button"
                    onClick={() => applyPreset("romantic")}
                    className="px-4 py-2 text-sm bg-pink-200 hover:bg-pink-300 text-pink-700 rounded-full transition-colors"
                  >
                    💕 Romantic
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("funny")}
                    className="px-4 py-2 text-sm bg-yellow-200 hover:bg-yellow-300 text-yellow-700 rounded-full transition-colors"
                  >
                    😜 Funny
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("friendly")}
                    className="px-4 py-2 text-sm bg-purple-200 hover:bg-purple-300 text-purple-700 rounded-full transition-colors"
                  >
                    🌸 Friendly
                  </button>
                </div>

                {/* Main Card Messages */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-pink-600 text-left">Main Card:</p>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 text-left">Question</label>
                    <input
                      type="text"
                      value={messages.question}
                      onChange={(e) => setMessages({ ...messages, question: e.target.value })}
                      className="valentine-input text-sm"
                      placeholder="Will You Be My Valentine?"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 text-left">Subtext</label>
                    <textarea
                      value={messages.subtext}
                      onChange={(e) => setMessages({ ...messages, subtext: e.target.value })}
                      className="valentine-input text-sm min-h-[80px] resize-none"
                      placeholder="Your sweet message here..."
                      rows={3}
                    />
                  </div>
                </div>

                {/* Thank You Page Messages */}
                <div className="space-y-3 pt-3 border-t border-pink-200">
                  <p className="text-sm font-medium text-pink-600 text-left">After they say Yes:</p>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 text-left">Heading</label>
                    <input
                      type="text"
                      value={messages.thankYouHeading}
                      onChange={(e) => setMessages({ ...messages, thankYouHeading: e.target.value })}
                      className="valentine-input text-sm"
                      placeholder="Yaaay!"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 text-left">Message 1</label>
                    <input
                      type="text"
                      value={messages.thankYouMessage1}
                      onChange={(e) => setMessages({ ...messages, thankYouMessage1: e.target.value })}
                      className="valentine-input text-sm"
                      placeholder="You just made me the happiest person!"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1 text-left">Message 2</label>
                    <input
                      type="text"
                      value={messages.thankYouMessage2}
                      onChange={(e) => setMessages({ ...messages, thankYouMessage2: e.target.value })}
                      className="valentine-input text-sm"
                      placeholder="I love you to the moon and back!"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={generateLink}
            disabled={!name.trim() || isUploading}
            className="btn-generate"
          >
            {isUploading ? "Uploading..." : "Generate Valentine Link 💌"}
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
