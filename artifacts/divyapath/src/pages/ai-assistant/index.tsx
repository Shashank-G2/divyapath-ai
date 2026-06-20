import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreateOpenaiConversation, useListOpenaiConversations, getListOpenaiConversationsQueryKey, useGetOpenaiMessages } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Explain Bhagavad Gita 2.47",
  "What is the meaning of Dharma?",
  "Plan my Kashi Yatra",
  "How to start meditating?"
];

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [convId, setConvId] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createConversation = useCreateOpenaiConversation();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const initConversation = async () => {
    if (convId) return convId;
    const res = await createConversation.mutateAsync({ data: { title: "Spiritual Guidance" } });
    setConvId(res.id);
    queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
    return res.id;
  };

  const handleSubmit = async (text: string) => {
    if (!text.trim() || isLoading) return;
    
    const userMsg = text.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      const currentConvId = await initConversation();
      const token = localStorage.getItem("divyapath_token");
      
      const response = await fetch(`/api/openai/conversations/${currentConvId}/messages`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ content: userMsg }),
      });

      if (!response.ok) throw new Error("Failed to get response");
      
      // SSE handling
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMsg = "";
      
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n").filter(l => l.trim() !== "");
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") break;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  assistantMsg += parsed.content;
                  setMessages(prev => {
                    const newMsgs = [...prev];
                    newMsgs[newMsgs.length - 1].content = assistantMsg;
                    return newMsgs;
                  });
                }
              } catch (e) {
                console.error("SSE parse error", e);
              }
            }
          }
        }
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to connect to the divine source.", variant: "destructive" });
      setMessages(prev => prev.slice(0, -1)); // Remove user message on failure
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
      <div className="p-4 border-b border-border flex items-center gap-3 bg-card z-10">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <span className="font-devanagari text-xl">ॐ</span>
        </div>
        <div>
          <h2 className="font-semibold text-foreground">AI Spiritual Guide</h2>
          <p className="text-xs text-muted-foreground">Ask anything about dharma, rituals, or scriptures</p>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-8">
            <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center text-primary/40 mb-4">
              <span className="font-devanagari text-5xl">ॐ</span>
            </div>
            <div>
              <h3 className="text-xl font-medium mb-2">Welcome, Seeker</h3>
              <p className="text-muted-foreground max-w-md mx-auto">How may I illuminate your spiritual path today?</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTIONS.map(s => (
                <Button 
                  key={s} 
                  variant="outline" 
                  className="justify-start text-left h-auto py-3 px-4 border-primary/20 hover:border-primary/50 hover:bg-primary/5 whitespace-normal"
                  onClick={() => handleSubmit(s)}
                >
                  <Sparkles className="w-4 h-4 mr-2 text-primary shrink-0" />
                  <span className="text-sm">{s}</span>
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground font-devanagari'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : 'ॐ'}
                </div>
                <div className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                  msg.role === 'user' 
                    ? 'bg-secondary/20 text-foreground rounded-tr-sm' 
                    : 'bg-muted/50 text-foreground rounded-tl-sm border border-border/50'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content || (isLoading && i === messages.length - 1 ? '...' : '')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 bg-card border-t border-border">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSubmit(input); }}
          className="flex gap-2 relative max-w-3xl mx-auto"
        >
          <Input 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask your spiritual question..."
            className="pr-12 rounded-full bg-background border-border focus-visible:ring-primary"
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="absolute right-1 top-1 bottom-1 h-auto rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={isLoading || !input.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
