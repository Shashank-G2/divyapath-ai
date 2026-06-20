import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  MapPin, 
  BookOpen, 
  MessageCircle, 
  Book, 
  Palette, 
  User, 
  Menu,
  Moon,
  Sun,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/temples", label: "Temples", icon: MapPin },
  { href: "/pilgrimage", label: "Pilgrimage", icon: MapPin },
  { href: "/mantras", label: "Mantras", icon: BookOpen },
  { href: "/ai-assistant", label: "AI Guru", icon: MessageCircle },
  { href: "/stories", label: "Stories", icon: Book },
  { href: "/art", label: "Divine Art", icon: Palette },
  { href: "/profile", label: "Profile", icon: User },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    localStorage.removeItem("divyapath_token");
    setLocation("/login");
  };

  const isAuthPage = location === "/login" || location === "/register" || location === "/";

  if (isAuthPage) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <span className="text-primary text-2xl font-devanagari mr-2">ॐ</span>
          <span className="font-semibold text-lg tracking-wide text-foreground">DivyaPath AI</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.href || (location.startsWith(item.href) && item.href !== "/");
              return (
                <li key={item.href}>
                  <Link href={item.href}>
                    <span className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors cursor-pointer ${
                      isActive 
                        ? "bg-primary text-primary-foreground font-medium" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}>
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-border flex flex-col gap-2">
          <Button variant="outline" className="w-full justify-start gap-2" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? "Light Mode" : "Night Prayer"}
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b border-border bg-card flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-primary text-2xl font-devanagari">ॐ</span>
            <span className="font-semibold text-lg">DivyaPath</span>
          </div>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64 p-0">
              <div className="h-16 flex items-center px-6 border-b border-border">
                <span className="text-primary text-2xl font-devanagari mr-2">ॐ</span>
                <span className="font-semibold text-lg tracking-wide">DivyaPath</span>
              </div>
              <nav className="py-4">
                <ul className="space-y-1 px-3">
                  {NAV_ITEMS.map((item) => {
                    const isActive = location === item.href || (location.startsWith(item.href) && item.href !== "/");
                    return (
                      <li key={item.href}>
                        <Link href={item.href}>
                          <span className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors cursor-pointer ${
                            isActive 
                              ? "bg-primary text-primary-foreground font-medium" 
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}>
                            <item.icon className="h-5 w-5" />
                            {item.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-8">
          {children}
        </main>
        
        {/* Mobile Bottom Nav */}
        <div className="md:hidden border-t border-border bg-card flex items-center justify-around h-16 pb-safe">
          {NAV_ITEMS.slice(1, 5).map((item) => {
            const isActive = location === item.href || (location.startsWith(item.href) && item.href !== "/");
            return (
              <Link key={item.href} href={item.href}>
                <span className={`flex flex-col items-center justify-center w-16 h-full cursor-pointer ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                  <item.icon className="h-5 w-5 mb-1" />
                  <span className="text-[10px]">{item.label}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
