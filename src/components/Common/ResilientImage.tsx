import React, { useState } from "react";
import { Shield, ImageOff } from "lucide-react";

interface ResilientImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClassName?: string;
  className?: string;
  imgClassName?: string;
  scrim?: boolean;
  children?: React.ReactNode;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  caption,
  aspectClassName = "aspect-video",
  className = "",
  imgClassName = "",
  scrim = false,
  children
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-slate-950 border border-slate-800/90 ${aspectClassName} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/30">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 text-emerald-400 mb-3">
            {hasError ? <Shield className="w-7 h-7" /> : <ImageOff className="w-7 h-7" />}
          </div>
          <p className="text-xs font-semibold text-slate-200 max-w-sm leading-relaxed">
            {caption || alt}
          </p>
        </div>
      )}

      {/* Subtle loading placeholder skeleton before image paints */}
      {!hasError && !isLoaded && (
        <div className="absolute inset-0 bg-slate-900 animate-pulse flex items-center justify-center">
          <Shield className="w-6 h-6 text-slate-700" />
        </div>
      )}

      {/* Measured contrast scrim for overlaid typography */}
      {scrim && (
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20 pointer-events-none" />
      )}

      {children}
    </div>
  );
};
