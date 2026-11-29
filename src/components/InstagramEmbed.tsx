"use client";

import { useEffect } from "react";
import Script from "next/script";
import { instagramReelId } from "@/lib/vanoce";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

type InstagramEmbedProps = {
  url: string;
  title: string;
};

export default function InstagramEmbed({ url, title }: InstagramEmbedProps) {
  useEffect(() => {
    window.instgrm?.Embeds?.process();
  }, [url]);

  const reelId = instagramReelId(url);
  const permalink = url.split("?")[0].replace(/\/$/, "");

  return (
    <div className="mx-auto w-full max-w-[328px]">
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={permalink}
        data-instgrm-version="14"
        style={{
          background: "#fff",
          border: 0,
          margin: 0,
          maxWidth: "100%",
          minWidth: "280px",
          width: "100%",
        }}
      >
        <a href={url} target="_blank" rel="noopener noreferrer">
          {title} na Instagramu
        </a>
      </blockquote>
      {reelId ? (
        <noscript>
          <iframe
            title={title}
            src={`https://www.instagram.com/reel/${reelId}/embed`}
            className="mt-2 h-[540px] w-full border-0"
            loading="lazy"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </noscript>
      ) : null}
      <Script
        src="https://www.instagram.com/embed.js"
        strategy="lazyOnload"
        onLoad={() => window.instgrm?.Embeds?.process()}
      />
    </div>
  );
}
