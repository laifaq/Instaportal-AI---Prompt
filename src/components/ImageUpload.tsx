import React, { useCallback, useRef } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  label: string;
  image: string | null;
  onImageChange: (image: string | null) => void;
  className?: string;
}

export function ImageUpload({
  label,
  image,
  onImageChange,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          onImageChange(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    },
    [onImageChange]
  );

  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onImageChange(null);
      if (inputRef.current) {
        inputRef.current.value = ""; // Reset input value to allow re-uploading same file
      }
    },
    [onImageChange]
  );

  const handleClick = useCallback(() => {
    if (!image && inputRef.current) {
      inputRef.current.click();
    }
  }, [image]);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && (
        <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          {label}
        </span>
      )}
      <div
        className={cn(
          "relative group flex flex-col items-center justify-center w-full aspect-square rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden cursor-pointer",
          image
            ? "border-emerald-500/50 bg-zinc-900"
            : "border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/50 bg-zinc-900/50"
        )}
        onClick={handleClick}
      >
        {image ? (
          <>
            <img
              src={image}
              alt="Uploaded"
              className="w-full h-full object-cover opacity-80 group-hover:opacity-40 transition-opacity"
            />
            <button
              onClick={handleRemove}
              className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <div className="bg-red-500/90 text-white p-3 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                <X className="w-6 h-6" />
              </div>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 text-zinc-500 group-hover:text-zinc-300 transition-colors">
            <div className="p-4 rounded-full bg-zinc-800 group-hover:bg-zinc-700 transition-colors">
              <Upload className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium">Click to upload</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
