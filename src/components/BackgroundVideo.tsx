import React from "react";

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 unselectable pointer-events-none z-[-1] overflow-hidden">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover opacity-25 filter blur-[1px] scale-105"
      >
        <source src="/bg-video.mp4" type="video/mp4" />
      </video>
      {/* Dark overlay gradient for contrast & readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/80 to-background/95" />
    </div>
  );
};

export default BackgroundVideo;
