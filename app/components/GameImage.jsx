"use client";
import { useState } from "react";
import Image from "next/image";
import { IoGameControllerOutline } from "react-icons/io5";

// RAWG can serve pre-cropped images (e.g. 600x400), which are a fraction of the
// full-size file. Using them directly skips the host's image optimizer, which
// on Vercel/Netlify free plans has a monthly limit.
export function rawgCrop(url, width = 600, height = 400) {
  if (!url || !url.includes("media.rawg.io/media/")) return url;
  if (url.includes("/media/crop/") || url.includes("/media/resize/")) return url;
  return url.replace("/media/", `/media/crop/${width}/${height}/`);
}

// next/image with a built-in fallback when RAWG has no picture or it fails
// to load, instead of pointing at placeholder files that don't exist.
export default function GameImage({ src, alt, className = "", width = 600, height = 400, priority = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`w-full h-full bg-gray-700 flex items-center justify-center ${className}`} role="img" aria-label={alt}>
        <IoGameControllerOutline className="text-4xl text-gray-500" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={rawgCrop(src, width, height)}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
