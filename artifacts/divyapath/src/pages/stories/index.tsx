import { useListStories, getListStoriesQueryKey, useGenerateStory } from "@workspace/api-client-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Sparkles } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const DEITIES = ["Shiva", "Krishna", "Rama", "Ganesha", "Durga", "Hanuman", "Saraswati"];
const THEMES = ["Devotion", "Courage", "Wisdom", "Compassion", "Justice", "Patience"];

export default function Stories() {
  const { data: stories, isLoading } = useListStories({ query: { queryKey: getListStoriesQueryKey() } });
  const generateStory = useGenerateStory();
  const [isOpen, setIsOpen] = useState(false);
  const [deity, setDeity] = useState("");
  const [theme, setTheme] = useState("");
  const [activeStory, setActiveStory] = useState<any>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleGenerate = () => {
    if (!deity || !theme) return;
    
    generateStory.mutate({
      data: { deity, theme, length: "medium" }
    }, {
      onSuccess: () => {
        toast({ title: "Story Woven", description: "A new divine tale has been created." });
        setIsOpen(false);
        queryClient.invalidateQueries({ queryKey: getListStoriesQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed to weave story", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold">Divine Tales</h1>
          <p className="text-muted-foreground mt-1">Read and generate stories from Hindu mythology</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
              <Sparkles className="w-4 h-4" /> Weave a Story
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="text-primary font-devanagari text-2xl">ॐ</span>
                Generate a Divine Tale
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-2">
                <Label>Choose Deity</Label>
                <Select value={deity} onValueChange={setDeity}>
                  <SelectTrigger><SelectValue placeholder="Select a deity" /></SelectTrigger>
                  <SelectContent>
                    {DEITIES.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Choose Theme</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger><SelectValue placeholder="Select a moral theme" /></SelectTrigger>
                  <SelectContent>
                    {THEMES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerate} disabled={!deity || !theme || generateStory.isPending} className="w-full">
                {generateStory.isPending ? "Channeling the story..." : "Generate Story"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {generateStory.isPending && (
        <div className="w-full h-64 bg-card rounded-2xl border border-primary/20 flex flex-col items-center justify-center text-center animate-pulse shadow-inner">
          <BookOpen className="w-12 h-12 text-primary/50 mb-4 animate-bounce" />
          <h3 className="text-xl font-medium text-primary">Weaving your story...</h3>
          <p className="text-sm text-muted-foreground mt-2">Gathering ancient wisdom from the cosmos</p>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <Card key={i} className="overflow-hidden border-border">
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories?.map((story) => (
            <Dialog key={story.id}>
              <DialogTrigger asChild>
                <Card className="overflow-hidden border-border hover:border-primary/50 transition-all cursor-pointer group hover:shadow-lg">
                  <div className="h-48 relative overflow-hidden bg-muted">
                    {story.coverImageUrl ? (
                      <img src={story.coverImageUrl} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-background">
                        <BookOpen className="w-10 h-10 text-primary/30 mb-2" />
                        <span className="text-xs font-medium text-primary/50 uppercase tracking-widest">{story.deity}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="font-bold text-white text-lg leading-tight line-clamp-2">{story.title}</h3>
                    </div>
                  </div>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0 overflow-hidden">
                <div className="h-48 shrink-0 relative">
                  {story.coverImageUrl ? (
                    <img src={story.coverImageUrl} alt={story.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                      <span className="font-devanagari text-6xl text-primary/20">ॐ</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                </div>
                <div className="px-6 pb-2 -mt-10 relative z-10 shrink-0">
                  <div className="flex gap-2 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded">{story.deity}</span>
                    {story.theme && <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">{story.theme}</span>}
                  </div>
                  <h2 className="text-3xl font-bold font-serif">{story.title}</h2>
                </div>
                <ScrollArea className="flex-1 px-6 pb-6">
                  <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none text-muted-foreground leading-loose pb-10 whitespace-pre-wrap">
                    {story.content}
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          ))}
          {stories?.length === 0 && (
            <div className="col-span-full py-20 text-center bg-card rounded-2xl border border-dashed text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No stories woven yet. Be the first to generate a divine tale.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
