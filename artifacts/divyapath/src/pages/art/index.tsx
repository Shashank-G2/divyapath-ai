import { useListArtworks, getListArtworksQueryKey, useGenerateArt } from "@workspace/api-client-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Palette, Sparkles, Download, Maximize2 } from "lucide-react";

const STYLES = ["Madhubani", "Tanjore", "Warli", "Miniature", "Digital Art", "Oil Painting", "Charcoal", "Cinematic"];

export default function DivineArt() {
  const { data: artworks, isLoading } = useListArtworks({ query: { queryKey: getListArtworksQueryKey() } });
  const generateArt = useGenerateArt();
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleGenerate = () => {
    if (!prompt) return;
    
    generateArt.mutate({
      data: { prompt, style }
    }, {
      onSuccess: () => {
        toast({ title: "Vision Received", description: "The divine art is being manifested." });
        setIsOpen(false);
        queryClient.invalidateQueries({ queryKey: getListArtworksQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed to generate art", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center py-10 bg-card rounded-3xl border border-border shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1599839619722-39751411ea63?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')] bg-cover bg-center opacity-5 mix-blend-overlay" />
        <Palette className="w-12 h-12 text-primary mx-auto mb-4 relative z-10" />
        <h1 className="text-4xl font-bold relative z-10 mb-2">Divine Art Gallery</h1>
        <p className="text-muted-foreground max-w-lg mx-auto relative z-10 mb-6">
          Explore and create beautiful AI-generated artwork inspired by Hindu mythology and sacred texts.
        </p>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2 relative z-10 shadow-lg shadow-primary/20">
              <Sparkles className="w-4 h-4" /> Create Artwork
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary" />
                Generate Divine Art
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-2">
                <Label>Vision (Prompt)</Label>
                <Textarea 
                  placeholder="e.g., Lord Krishna playing flute in a mystical forest..." 
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Art Style</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger><SelectValue placeholder="Select an artistic style" /></SelectTrigger>
                  <SelectContent>
                    {STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerate} disabled={!prompt || generateArt.isPending} className="w-full">
                {generateArt.isPending ? "Manifesting..." : "Generate Artwork"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {generateArt.isPending && (
        <div className="w-full max-w-sm mx-auto aspect-square bg-card rounded-2xl border-2 border-primary/30 flex flex-col items-center justify-center text-center animate-pulse shadow-[0_0_40px_-10px_rgba(var(--primary),0.3)]">
          <Palette className="w-10 h-10 text-primary/50 mb-4 animate-spin-slow" />
          <h3 className="text-lg font-medium text-primary">Channeling divine art...</h3>
          <p className="text-xs text-muted-foreground mt-2">This may take a moment</p>
        </div>
      )}

      {isLoading ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {[1,2,3,4,5].map(i => (
            <Skeleton key={i} className={`w-full rounded-2xl ${i % 2 === 0 ? 'h-64' : 'h-96'}`} />
          ))}
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {artworks?.map((art) => (
            <Dialog key={art.id}>
              <DialogTrigger asChild>
                <div className="relative group rounded-2xl overflow-hidden cursor-pointer break-inside-avoid border border-border bg-card">
                  {art.imageUrl ? (
                    <img src={art.imageUrl} alt={art.prompt} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="w-full h-64 flex flex-col items-center justify-center bg-muted">
                      <span className="font-devanagari text-4xl text-muted-foreground/30">ॐ</span>
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100">
                    <div className="flex justify-between items-end">
                      <div>
                        {art.style && <span className="text-[10px] uppercase font-bold tracking-wider text-primary-foreground/80 bg-primary/80 px-2 py-0.5 rounded mb-2 inline-block backdrop-blur-md">{art.style}</span>}
                        <p className="text-white text-sm font-medium line-clamp-2 drop-shadow-md">{art.prompt}</p>
                      </div>
                      <div className="shrink-0 ml-4 p-2 bg-white/20 hover:bg-white/40 rounded-full backdrop-blur-md transition-colors">
                        <Maximize2 className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-4xl p-1 bg-transparent border-none shadow-none">
                <div className="relative rounded-lg overflow-hidden bg-black flex flex-col items-center">
                  {art.imageUrl && <img src={art.imageUrl} alt={art.prompt} className="max-h-[85vh] w-auto object-contain" />}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 pt-20">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        {art.style && <span className="text-xs font-semibold text-primary/90 mb-1 block uppercase tracking-wider">{art.style}</span>}
                        <p className="text-white/90 text-sm md:text-base">{art.prompt}</p>
                      </div>
                      <Button variant="outline" size="icon" className="shrink-0 rounded-full bg-white/10 border-white/20 text-white hover:bg-white/30 backdrop-blur-md" asChild>
                        <a href={art.imageUrl || '#'} target="_blank" download>
                          <Download className="w-4 h-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      )}
    </div>
  );
}
