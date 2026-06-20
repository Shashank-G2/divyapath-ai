import { useGetTemple, getGetTempleQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Clock, Ticket, Globe, Phone, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function TempleDetail() {
  const params = useParams<{ id: string }>();
  const { data: temple, isLoading } = useGetTemple(params.id!, { 
    query: { enabled: !!params.id, queryKey: getGetTempleQueryKey(params.id!) } 
  });

  if (isLoading) {
    return <div className="p-4 space-y-4 max-w-4xl mx-auto"><Skeleton className="h-64 w-full" /></div>;
  }

  if (!temple) return <div>Temple not found</div>;

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="w-full h-[40vh] md:h-[50vh] relative rounded-2xl overflow-hidden mb-8 shadow-xl">
        {temple.imageUrl ? (
          <img src={temple.imageUrl} alt={temple.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <span className="text-8xl font-devanagari text-primary/20">ॐ</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 md:p-10">
          <div className="flex gap-2 mb-3">
            {temple.deity && <Badge className="bg-primary hover:bg-primary">{temple.deity}</Badge>}
            <Badge variant="secondary">{temple.category}</Badge>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">{temple.name}</h1>
          <div className="flex items-center text-muted-foreground text-lg">
            <MapPin className="w-5 h-5 mr-2" />
            {temple.city ? `${temple.city}, ` : ''}{temple.state}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4 md:px-0">
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b border-border pb-2">About the Temple</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {temple.description || "No description available."}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 border-b border-border pb-2">Reviews</h2>
            <div className="p-6 border border-dashed rounded-xl text-center text-muted-foreground">
              Reviews coming soon...
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <h3 className="font-semibold text-lg mb-4">Temple Details</h3>
            <ul className="space-y-4">
              {temple.timings && (
                <li className="flex gap-3">
                  <Clock className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Timings</p>
                    <p className="text-sm text-muted-foreground">{temple.timings}</p>
                  </div>
                </li>
              )}
              {temple.entryFee && (
                <li className="flex gap-3">
                  <Ticket className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Entry Fee</p>
                    <p className="text-sm text-muted-foreground">{temple.entryFee}</p>
                  </div>
                </li>
              )}
              {temple.website && (
                <li className="flex gap-3">
                  <Globe className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Website</p>
                    <a href={temple.website} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline truncate block">
                      {temple.website}
                    </a>
                  </div>
                </li>
              )}
              {temple.phone && (
                <li className="flex gap-3">
                  <Phone className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">{temple.phone}</p>
                  </div>
                </li>
              )}
            </ul>

            <Button className="w-full mt-6 shadow-md shadow-primary/20">
              Add to Pilgrimage
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
