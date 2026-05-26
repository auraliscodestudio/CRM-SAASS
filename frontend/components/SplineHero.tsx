"use client";

import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-purple-950 to-black" />
  ),
});

export default function SplineHero() {
  return (
    <div className="absolute inset-0 -z-10">
      <Spline scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black pointer-events-none" />
    </div>
  );
}
