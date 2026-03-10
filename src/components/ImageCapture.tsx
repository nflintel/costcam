import { useRef } from "react";
import { Camera, Upload } from "lucide-react";

interface ImageCaptureProps {
  onImageCaptured: (base64: string, preview: string) => void;
  isAnalyzing: boolean;
}

export function ImageCapture({ onImageCaptured, isAnalyzing }: ImageCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] || result;
      onImageCaptured(base64, result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-2xl font-bold tracking-tight text-foreground">
            AIM & PRICE
          </p>
          <p className="text-xs text-muted-foreground tracking-widest uppercase">
            Drop &bull; Shoot &bull; Upload
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => cameraInputRef.current?.click()}
            disabled={isAnalyzing}
            className="border border-foreground/20 px-6 py-3 font-display text-sm font-bold tracking-wider uppercase text-foreground flex items-center gap-2 hover:border-primary hover:text-primary transition-all duration-200 disabled:opacity-50"
          >
            <Camera size={16} />
            Shoot
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzing}
            className="border border-foreground/20 px-6 py-3 font-display text-sm font-bold tracking-wider uppercase text-foreground flex items-center gap-2 hover:border-primary hover:text-primary transition-all duration-200 disabled:opacity-50"
          >
            <Upload size={16} />
            Upload
          </button>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
