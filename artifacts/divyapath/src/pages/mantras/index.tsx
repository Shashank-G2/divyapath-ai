import { useListMantras, getListMantrasQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Mantras() {
  const [search, setSearch] = useState("");
  const { data: mantras, isLoading } = useListMantras({ search }, { query: { queryKey: getListMantrasQueryKey({ search }) } });

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="text-center py-8 bg-card rounded-3xl border border-border shadow-sm mb-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
        <span className="text-primary text-5xl font-devanagari relative z-10 mb-4 block">ॐ</span>
        <h1 className="text-3xl font-bold relative z-10">Sacred Mantras</h1>
        <p className="text-muted-foreground mt-2 relative z-10">Chants for peace, prosperity, and spiritual growth</p>
      </div>

      <div className="max-w-md mx-auto mb-8">
        <Input 
          placeholder="Search mantras by name, deity, or meaning..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-full px-6 bg-card"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid gap-6">
          {mantras?.map((mantra) => (
            <Card key={mantra.id} className="border-border hover:shadow-md transition-shadow overflow-hidden">
              <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold">{mantra.title}</h2>
                      <div className="flex gap-2 mt-2">
                        {mantra.deity && <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{mantra.deity}</Badge>}
                        {mantra.category && <Badge variant="outline">{mantra.category}</Badge>}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-muted/50 rounded-xl border border-border/50">
                    <p className="font-devanagari text-2xl md:text-3xl leading-relaxed text-foreground text-center">
                      {mantra.sanskritText}
                    </p>
                    {mantra.transliteration && (
                      <p className="text-center text-sm mt-4 text-muted-foreground italic">
                        {mantra.transliteration}
                      </p>
                    )}
                  </div>

                  {mantra.meaning && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-1">Meaning</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{mantra.meaning}</p>
                    </div>
                  )}
                  
                  {mantra.benefits && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-1">Benefits</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{mantra.benefits}</p>
                    </div>
                  )}
                </div>
                
                {mantra.audioUrl && (
                  <div className="md:w-auto shrink-0 flex md:flex-col justify-center items-center md:border-l md:pl-6 border-border">
                    <Button variant="outline" size="icon" className="w-12 h-12 rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                      <Volume2 className="w-5 h-5" />
                    </Button>
                    <span className="ml-3 md:ml-0 md:mt-2 text-xs font-medium text-muted-foreground">Listen</span>
                  </div>
                )}
              </div>
            </Card>
          ))}
          {mantras?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No mantras found matching your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
