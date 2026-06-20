import { useListPilgrimages, getListPilgrimagesQueryKey, useCreatePilgrimage } from "@workspace/api-client-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, MapPin, Calendar, Navigation } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function PilgrimagePlanner() {
  const { data: pilgrimages, isLoading } = useListPilgrimages({ query: { queryKey: getListPilgrimagesQueryKey() } });
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createPilgrimage = useCreatePilgrimage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createPilgrimage.mutate({
      data: { name, description }
    }, {
      onSuccess: () => {
        toast({ title: "Pilgrimage Planned", description: "May your journey be blessed." });
        setIsOpen(false);
        queryClient.invalidateQueries({ queryKey: getListPilgrimagesQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Pilgrimage Planner</h1>
          <p className="text-muted-foreground mt-1">Organize your sacred journeys (Yatras)</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-md shadow-primary/20">
              <Plus className="w-4 h-4" /> Plan Yatra
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Plan a New Pilgrimage</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Journey Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Char Dham Yatra" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Thoughts about this journey..." />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createPilgrimage.isPending}>
                  {createPilgrimage.isPending ? "Planning..." : "Begin Journey"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : pilgrimages?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No Pilgrimages Planned</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">Start organizing your spiritual journeys. Add temples, set dates, and prepare for your yatra.</p>
          <Button onClick={() => setIsOpen(true)}>Plan Your First Yatra</Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pilgrimages?.map(p => (
            <Card key={p.id} className="border-border hover:border-primary/30 transition-colors cursor-pointer group overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className={
                    p.status === 'COMPLETED' ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400' :
                    p.status === 'ONGOING' ? 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400'
                  }>
                    {p.status}
                  </Badge>
                </div>
                <CardTitle className="group-hover:text-primary transition-colors">{p.name}</CardTitle>
                {p.description && <CardDescription className="line-clamp-2">{p.description}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 mr-2" />
                  {p.startDate ? new Date(p.startDate).toLocaleDateString() : 'Dates not set'}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Navigation className="w-4 h-4 mr-2" />
                  {p.stops?.length || 0} destinations planned
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Just a simple badge component since I didn't import it at the top
function Badge({ children, className, variant = "default" }: any) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>{children}</span>
}
