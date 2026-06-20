import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
      
      <header className="relative z-10 p-6 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-primary text-3xl font-devanagari">ॐ</span>
          <span className="font-semibold text-xl tracking-wide">DivyaPath AI</span>
        </div>
        <nav className="flex gap-4">
          <Button variant="ghost" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/register">Begin Journey</Link>
          </Button>
        </nav>
      </header>

      <main className="relative z-10 flex flex-col items-center justify-center pt-24 pb-32 px-6 text-center max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 text-foreground">
          Your Divine Journey <br/><span className="text-primary">Begins Here</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl">
          Discover sacred temples, plan your pilgrimages, and explore the depths of spiritual wisdom with your AI spiritual companion.
        </p>
        
        <div className="flex flex-wrap justify-center gap-4">
          <Button size="lg" asChild className="text-lg px-8 bg-primary hover:bg-primary/90 rounded-full shadow-lg shadow-primary/20">
            <Link href="/temples">Explore Temples</Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="text-lg px-8 rounded-full border-primary/20 hover:bg-primary/5">
            <Link href="/ai-assistant">Ask Spiritual AI</Link>
          </Button>
        </div>

        <div className="mt-32 w-full p-8 rounded-3xl bg-card border border-card-border shadow-xl">
          <h2 className="text-sm uppercase tracking-widest text-primary font-semibold mb-4">Mantra of the Day</h2>
          <div className="font-devanagari text-3xl mb-4 text-foreground">
            कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
          </div>
          <p className="text-muted-foreground italic">
            "You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions."
          </p>
          <p className="text-sm text-primary/80 mt-2">— Bhagavad Gita 2.47</p>
        </div>
      </main>
    </div>
  );
}
