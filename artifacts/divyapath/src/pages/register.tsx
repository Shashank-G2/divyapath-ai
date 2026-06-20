import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@workspace/api-client-react";
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const register = useRegister();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate(
      { data: { name, email, password } },
      {
        onSuccess: (data) => {
          localStorage.setItem("divyapath_token", data.accessToken);
          toast({ title: "Welcome", description: "Your journey begins." });
          setLocation("/temples");
        },
        onError: (error) => {
          toast({ title: "Error", description: error.message || "Failed to register", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-10" />
      
      <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-2xl relative z-10 border border-border">
        <div className="text-center mb-8">
          <span className="text-primary text-5xl font-devanagari block mb-4">ॐ</span>
          <h1 className="text-3xl font-bold">Begin Journey</h1>
          <p className="text-muted-foreground mt-2">Create your spiritual profile</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input 
              id="name" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
              placeholder="Your Name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              placeholder="devotee@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
          
          <Button type="submit" className="w-full mt-6" disabled={register.isPending}>
            {register.isPending ? "Creating..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already a seeker?{" "}
          <Link href="/login">
            <span className="text-primary hover:underline cursor-pointer">Login here</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
