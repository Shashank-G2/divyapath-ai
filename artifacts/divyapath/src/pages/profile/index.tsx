import { useGetMe, getGetMeQueryKey, useGetUserStats, getGetUserStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, BookOpen, Palette, Book, User as UserIcon } from "lucide-react";

export default function Profile() {
  const { data: user, isLoading: userLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: stats, isLoading: statsLoading } = useGetUserStats({ query: { queryKey: getGetUserStatsQueryKey() } });

  const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'ॐ';

  if (userLoading || statsLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 p-4">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="relative rounded-3xl overflow-hidden bg-card border border-border shadow-sm">
        <div className="h-32 md:h-48 bg-[url('https://images.unsplash.com/photo-1514222216503-463806fb6168?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
        
        <div className="relative px-6 pb-6 md:px-10 md:pb-10 -mt-12 md:-mt-16 flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
          <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-card shadow-xl ring-2 ring-primary/20">
            <AvatarImage src={user?.avatarUrl || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl md:text-4xl font-devanagari">
              {user?.name ? getInitials(user.name) : 'ॐ'}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 pb-2">
            <h1 className="text-2xl md:text-4xl font-bold">{user?.name}</h1>
            <p className="text-muted-foreground font-medium flex items-center justify-center md:justify-start gap-2 mt-1">
              <UserIcon className="w-4 h-4" /> {user?.email}
            </p>
          </div>
          
          <div className="pb-2 text-sm text-muted-foreground hidden md:block">
            Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : ''}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <h2 className="text-xl font-bold px-2">Spiritual Journey</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
              <MapPin className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold">{stats?.templesVisited || 0}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">Temples Visited</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold">{stats?.mantrasLearned || 0}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">Mantras Learned</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              <Book className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold">{stats?.storiesRead || 0}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">Stories Woven</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4">
              <Palette className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold">{stats?.artworkCreated || 0}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">Art Created</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
