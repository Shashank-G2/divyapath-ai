import { useListTemples, getListTemplesQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Temples() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListTemples({ search }, { query: { queryKey: getListTemplesQueryKey({ search }) } });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Sacred Temples</h1>
          <p className="text-muted-foreground mt-1">Discover divine destinations across India</p>
        </div>
        <div className="w-full md:w-72">
          <Input 
            placeholder="Search temples, deities, locations..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="overflow-hidden border-border">
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.temples.map((temple) => (
            <Link key={temple.id} href={`/temples/${temple.id}`}>
              <Card className="overflow-hidden border-border hover:shadow-lg transition-all hover:border-primary/50 cursor-pointer group">
                <div className="h-48 relative overflow-hidden bg-muted">
                  {temple.imageUrl ? (
                    <img 
                      src={temple.imageUrl} 
                      alt={temple.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-primary/30">
                      <span className="text-6xl font-devanagari">ॐ</span>
                    </div>
                  )}
                  {temple.isFeatured && (
                    <div className="absolute top-2 right-2 bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded font-medium shadow-sm">
                      Featured
                    </div>
                  )}
                </div>
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">{temple.name}</h3>
                    {temple.avgRating ? (
                      <div className="flex items-center gap-1 text-sm font-medium bg-muted px-1.5 py-0.5 rounded">
                        <Star className="w-3.5 h-3.5 fill-secondary text-secondary" />
                        {temple.avgRating.toFixed(1)}
                      </div>
                    ) : null}
                  </div>
                  
                  <div className="flex items-center text-sm text-muted-foreground mb-3">
                    <MapPin className="w-4 h-4 mr-1 opacity-70" />
                    <span className="line-clamp-1">{temple.city ? `${temple.city}, ` : ''}{temple.state}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-4 flex-wrap">
                    {temple.deity && (
                      <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                        {temple.deity}
                      </Badge>
                    )}
                    {temple.category && (
                      <Badge variant="secondary" className="opacity-80">
                        {temple.category}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {data?.temples.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed rounded-xl">
              No temples found matching your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
