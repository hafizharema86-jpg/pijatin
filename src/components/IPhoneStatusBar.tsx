import React from "react";

interface IPhoneStatusBarProps {
  theme?: "light" | "dark";
  time?: string;
  hasDynamicIsland?: boolean;
}

export default function IPhoneStatusBar(_props?: IPhoneStatusBarProps) {
  // Memberikan safe-area status bar yang pas (24px - 28px) untuk perangkat mobile/webview
  // agar tombol navigasi dan header tidak menempel ke tepi atas layar / status bar HP
  return <div className="w-full h-7 shrink-0 pointer-events-none" aria-hidden="true" />;
}

