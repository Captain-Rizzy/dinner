import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Upload, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminGallery() {
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");
  const utils = trpc.useUtils();

  const { data: images, isLoading } = trpc.gallery.listAll.useQuery();

  const upload = trpc.gallery.upload.useMutation({
    onSuccess: () => {
      toast.success("Image uploaded!");
      utils.gallery.listAll.invalidate();
      utils.gallery.list.invalidate();
      setCaption("");
      setUploading(false);
    },
    onError: (err) => {
      toast.error(err.message);
      setUploading(false);
    },
  });

  const del = trpc.gallery.delete.useMutation({
    onSuccess: () => {
      toast.success("Image removed.");
      utils.gallery.listAll.invalidate();
      utils.gallery.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      upload.mutate({ base64, mimeType: file.type, caption: caption || undefined });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl text-foreground font-bold">Gallery</h1>
        <p className="text-foreground/50 text-sm font-body mt-1">Upload and manage event photos</p>
      </div>

      {/* Upload area */}
      <div className="bg-navy-card border border-border/40 rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-base font-semibold text-foreground">Upload New Image</h3>
        <div>
          <Label className="text-foreground/60 text-xs font-body uppercase tracking-wider">Caption (optional)</Label>
          <Input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Image caption..." className="mt-1 bg-navy border-border/50 focus:border-gold/50" />
        </div>
        <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition-colors ${uploading ? "border-gold/30 bg-gold/5" : "border-border/40 hover:border-gold/40 hover:bg-gold/5"}`}>
          <Upload size={24} className="text-gold/60 mb-2" />
          <p className="text-foreground/50 text-sm font-body">{uploading ? "Uploading..." : "Click to upload or drag & drop"}</p>
          <p className="text-foreground/30 text-xs font-body mt-1">PNG, JPG, WebP up to 5MB</p>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => handleFileUpload(e.target.files)}
          />
        </label>
      </div>

      {/* Gallery grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
        </div>
      ) : images?.length === 0 ? (
        <div className="text-center py-12 bg-navy-card border border-border/40 rounded-2xl">
          <p className="text-foreground/40 font-body text-sm">No images yet. Upload your first photo above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {images?.map((img) => (
            <div key={img.id} className="group relative rounded-xl overflow-hidden border border-border/30 aspect-square">
              <img src={img.url} alt={img.caption ?? ""} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => del.mutate({ id: img.id })}
                  className="w-9 h-9 rounded-full bg-red-500/80 flex items-center justify-center text-white hover:bg-red-500 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {img.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
                  <p className="text-white text-xs font-body truncate">{img.caption}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
