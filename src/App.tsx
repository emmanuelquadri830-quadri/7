import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { 
  Search, 
  MessageSquare, 
  BookOpen, 
  Layout, 
  Settings, 
  Send, 
  Sparkles, 
  ChevronRight, 
  Book, 
  Clock, 
  Star,
  MoreVertical,
  Plus,
  ArrowRight,
  GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { streamChatResponse } from "./services/geminiService";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "model",
      content: "Hello! I'm Lumina, your AI learning companion. What would you like to explore today? We could dive into **Quantum Computing**, discuss the nuances of **Modern Architecture**, or perhaps solve some **Complex Algorithms** together.",
      timestamp: new Date(),
      suggestions: ["Explain Quantum Entanglement", "History of Bauhaus", "Big O Notation basics"]
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    let aiContent = "";
    const aiMessageId = (Date.now() + 1).toString();
    
    setMessages((prev) => [
      ...prev,
      { id: aiMessageId, role: "model", content: "", timestamp: new Date() }
    ]);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    try {
      const stream = streamChatResponse(text, history);
      for await (const chunk of stream) {
        aiContent += chunk;
        setMessages((prev) => 
          prev.map((m) => m.id === aiMessageId ? { ...m, content: aiContent } : m)
        );
      }

      // Simple parser for suggestions (looking for lines starting with numbers or bullets at the end)
      const lines = aiContent.split("\n");
      const lastLines = lines.slice(-5);
      const suggestions: string[] = [];
      lastLines.forEach(line => {
        const match = line.match(/^(\d+\.|\*|-)\s*(.*)/);
        if (match && match[2] && match[2].length < 50 && match[2].length > 5) {
          suggestions.push(match[2].trim().replace(/\?$/, "") + "?");
        }
      });

      if (suggestions.length > 0) {
        setMessages((prev) => 
          prev.map((m) => m.id === aiMessageId ? { ...m, suggestions: suggestions.slice(0, 3) } : m)
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 border-r border-border bg-sidebar flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <span className="font-bold tracking-tight text-lg">THE LEARNING COMPANY</span>
        </div>

        <div className="px-4 py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search topics..." 
              className="pl-9 bg-background/50 border-none focus-visible:ring-1 focus-visible:ring-primary/20"
            />
          </div>
        </div>

        <ScrollArea className="flex-1 px-4 py-4">
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-3">Recent Sessions</h3>
              <div className="space-y-1">
                {[
                  { title: "Quantum Physics Intro", date: "2h ago", icon: Sparkles },
                  { title: "React Design Patterns", date: "Yesterday", icon: Layout },
                  { title: "Macroeconomics 101", date: "3 days ago", icon: BookOpen },
                ].map((item, i) => (
                  <button 
                    key={i}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-colors text-sm group"
                  >
                    <item.icon className="w-4 h-4 text-primary" />
                    <div className="flex-1 text-left truncate">
                      <p className="font-medium truncate">{item.title}</p>
                      <p className="text-[10px] text-muted-foreground">{item.date}</p>
                    </div>
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-3">Your Courses</h3>
              <div className="space-y-3">
                {[
                  { title: "Advanced AI Ethics", progress: 65 },
                  { title: "Data Structures", progress: 40 },
                ].map((course, i) => (
                  <div key={i} className="px-2">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium">{course.title}</span>
                      <span className="text-muted-foreground">{course.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-accent rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-500" 
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-accent/50">
            <Avatar className="w-9 h-9 border-2 border-background">
              <AvatarImage src="https://picsum.photos/seed/student/100/100" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">Alex Rivera</p>
              <p className="text-[10px] text-muted-foreground truncate">Premium Member</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative bg-background">
        {/* Header */}
        <header className="h-16 border-bottom border-border flex items-center justify-between px-8 bg-background/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-medium px-2.5 py-0.5">
                Active Session
              </Badge>
              <Separator orientation="vertical" className="h-4 mx-2" />
              <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <Book className="w-4 h-4" />
                Foundations of Modern AI
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2 mr-2">
              {[1, 2, 3].map(i => (
                <Avatar key={i} className="w-7 h-7 border-2 border-background">
                  <AvatarImage src={`https://picsum.photos/seed/user${i}/100/100`} />
                </Avatar>
              ))}
              <div className="w-7 h-7 rounded-full bg-accent border-2 border-background flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                +12
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-2 text-xs font-semibold rounded-full px-4">
              <Plus className="w-3.5 h-3.5" />
              Invite
            </Button>
            <Button size="sm" className="gap-2 text-xs font-semibold rounded-full px-4 shadow-lg shadow-primary/20">
              Share Session
            </Button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 relative overflow-hidden flex flex-col">
          <ScrollArea ref={scrollRef} className="flex-1 px-8 py-8">
            <div className="max-w-3xl mx-auto space-y-10 pb-24">
              <AnimatePresence initial={false}>
                {messages.map((message, idx) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className={cn(
                      "flex gap-6",
                      message.role === "user" ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className="flex-shrink-0 mt-1">
                      {message.role === "model" ? (
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-sm">
                          <Sparkles className="w-5 h-5" />
                        </div>
                      ) : (
                        <Avatar className="w-10 h-10 rounded-2xl border-2 border-background shadow-sm">
                          <AvatarImage src="https://picsum.photos/seed/student/100/100" />
                          <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                      )}
                    </div>

                    <div className={cn(
                      "flex flex-col gap-3 max-w-[85%]",
                      message.role === "user" ? "items-end" : "items-start"
                    )}>
                      <div className={cn(
                        "p-5 rounded-3xl shadow-sm border",
                        message.role === "user" 
                          ? "bg-primary text-primary-foreground border-primary/20 rounded-tr-none" 
                          : "bg-card border-border rounded-tl-none"
                      )}>
                        <div className={cn(
                          "prose prose-sm max-w-none",
                          message.role === "user" ? "prose-invert" : "prose-neutral"
                        )}>
                          <ReactMarkdown
                            components={{
                              p: ({ children }) => <p className="leading-relaxed mb-4 last:mb-0">{children}</p>,
                              strong: ({ children }) => <strong className="font-bold text-primary">{children}</strong>,
                              code: ({ children }) => (
                                <div className="my-4 rounded-xl overflow-hidden border border-border bg-muted/30">
                                  <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
                                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Code Snippet</span>
                                    <button className="text-[10px] text-primary font-bold hover:underline">Copy</button>
                                  </div>
                                  <pre className="p-4 text-xs font-mono overflow-x-auto">
                                    <code>{children}</code>
                                  </pre>
                                </div>
                              ),
                              h3: ({ children }) => (
                                <div className="flex items-center gap-2 mt-6 mb-3">
                                  <div className="w-1 h-4 bg-primary rounded-full" />
                                  <h3 className="text-sm font-bold tracking-tight">{children}</h3>
                                </div>
                              ),
                              ul: ({ children }) => <ul className="list-disc pl-4 space-y-2 mb-4">{children}</ul>,
                              li: ({ children }) => <li className="text-sm">{children}</li>,
                              blockquote: ({ children }) => (
                                <div className="my-4 p-4 bg-primary/5 border-l-4 border-primary rounded-r-xl italic text-sm">
                                  {children}
                                </div>
                              )
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      </div>

                      {/* Adaptive Interaction Cards */}
                      {message.role === "model" && message.suggestions && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {message.suggestions.map((suggestion, i) => (
                            <motion.button
                              key={i}
                              whileHover={{ scale: 1.02, y: -2 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleSend(suggestion)}
                              className="px-4 py-2 rounded-full bg-secondary hover:bg-accent text-xs font-semibold text-secondary-foreground border border-border transition-all flex items-center gap-2 group"
                            >
                              {suggestion}
                              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                            </motion.button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2 px-1">
                        <span className="text-[10px] text-muted-foreground font-medium">
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {message.role === "model" && (
                          <>
                            <Separator orientation="vertical" className="h-2" />
                            <button className="text-[10px] text-muted-foreground hover:text-primary font-medium transition-colors">Helpful</button>
                            <button className="text-[10px] text-muted-foreground hover:text-primary font-medium transition-colors">Copy</button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-6"
                >
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="flex items-center gap-1.5 px-5 py-4 bg-card border border-border rounded-3xl rounded-tl-none shadow-sm">
                    <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </motion.div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-background via-background to-transparent pt-12">
            <div className="max-w-3xl mx-auto">
              {/* Quick Suggestions */}
              {!input && !isTyping && (
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                  {["Deep dive into Qubits", "Real-world AI applications", "Explain Neural Networks"].map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(s)}
                      className="whitespace-nowrap px-4 py-1.5 rounded-full bg-background border border-border text-[10px] font-bold text-muted-foreground hover:border-primary hover:text-primary transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/5 rounded-[2rem] blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
                <div className="relative flex items-end gap-3 bg-card border border-border p-3 rounded-[1.8rem] shadow-xl shadow-primary/5">
                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full text-muted-foreground hover:text-primary shrink-0">
                    <Plus className="w-5 h-5" />
                  </Button>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Ask Lumina anything..."
                    className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2.5 px-1 text-sm min-h-[44px] max-h-32 scrollbar-hide"
                    rows={1}
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full text-muted-foreground hover:text-primary">
                      <MessageSquare className="w-5 h-5" />
                    </Button>
                    <Button 
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isTyping}
                      className="h-10 w-10 rounded-full shadow-lg shadow-primary/20 p-0 shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-center text-muted-foreground mt-4 font-medium tracking-wide">
                Lumina may provide insights based on your learning history. <span className="text-primary cursor-pointer hover:underline">Learn more</span>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Right Panel - Contextual Info */}
      <aside className="w-80 border-l border-border bg-sidebar p-6 hidden lg:flex flex-col gap-6 overflow-y-auto">
        <div className="space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Learning Context
          </h3>
          <Card className="bg-background/50 border-none shadow-none">
            <CardContent className="p-4 space-y-4">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Current Topic</p>
                <p className="text-sm font-semibold">Quantum Computing Fundamentals</p>
              </div>
              <Separator className="bg-border/50" />
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Key Concepts</p>
                <div className="flex flex-wrap gap-1.5">
                  {["Superposition", "Entanglement", "Qubits", "Decoherence"].map(tag => (
                    <Badge key={tag} variant="outline" className="text-[10px] font-medium bg-background/50 border-border/50">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Learning Streak
          </h3>
          <div className="grid grid-cols-7 gap-1">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <span className="text-[9px] font-bold text-muted-foreground">{day}</span>
                <div className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold",
                  i < 5 ? "bg-primary text-primary-foreground shadow-sm" : "bg-accent text-muted-foreground"
                )}>
                  {i + 10}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-xl shadow-primary/20 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-3">
                <Star className="w-4 h-4 fill-white" />
              </div>
              <p className="text-xs font-bold mb-1">Upgrade to Pro</p>
              <p className="text-[10px] opacity-80 mb-4 leading-relaxed">Get unlimited AI reasoning, custom learning paths, and expert mentorship.</p>
              <Button size="sm" variant="secondary" className="w-full text-[10px] font-bold h-8 bg-white text-primary hover:bg-white/90 border-none">
                Start Free Trial
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
