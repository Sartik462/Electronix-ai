import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Loader2, ThumbsUp, ThumbsDown, Sparkles, BookOpen, TestTube, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { mockSentimentAnalysis, delay } from "@/lib/mockApi";

interface SentimentResult {
  label: "positive" | "negative";
  score: number;
}

const SentimentAnalysis = () => {
  const [text, setText] = useState("");
  const [result, setResult] = useState<SentimentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemo, setIsDemo] = useState(true); // Start in demo mode
  const { toast } = useToast();

  const handlePredict = async () => {
    if (!text.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter some text to analyze.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      let data: SentimentResult;
      
      if (isDemo) {
        // Use mock API for demo
        await delay(800 + Math.random() * 700); // Simulate API delay
        data = mockSentimentAnalysis(text);
        
        toast({
          title: "Analysis Complete",
          description: `Sentiment detected: ${data.label} (${(data.score * 100).toFixed(1)}% confidence)`,
        });
      } else {
        // Try real API
        const response = await fetch("http://localhost:8000/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        });

        if (!response.ok) {
          throw new Error("Failed to analyze sentiment");
        }

        data = await response.json();
        
        toast({
          title: "Analysis Complete",
          description: `Sentiment detected: ${data.label} (${(data.score * 100).toFixed(1)}% confidence)`,
        });
      }
      
      setResult(data);
      
    } catch (error) {
      if (isDemo) {
        // This shouldn't happen in demo mode, but fallback
        toast({
          title: "Demo Error",
          description: "Something went wrong with the demo. Please try again.",
          variant: "destructive",
        });
      } else {
        // Switch to demo mode automatically
        setIsDemo(true);
        toast({
          title: "Switched to Demo Mode",
          description: "Backend not available. Using demo sentiment analysis.",
        });
        
        // Retry with demo mode
        await delay(500);
        const demoResult = mockSentimentAnalysis(text);
        setResult(demoResult);
        
        toast({
          title: "Demo Analysis Complete",
          description: `Sentiment detected: ${demoResult.label} (${(demoResult.score * 100).toFixed(1)}% confidence)`,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getSentimentDisplay = (result: SentimentResult) => {
    const isPositive = result.label === "positive";
    const confidence = (result.score * 100).toFixed(1);
    
    return {
      icon: isPositive ? ThumbsUp : ThumbsDown,
      color: isPositive ? "positive" : "negative",
      bgColor: isPositive ? "positive-bg" : "negative-bg",
      textColor: isPositive ? "positive" : "negative",
      label: isPositive ? "Positive" : "Negative",
      confidence,
    };
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        {/* Demo Mode Toggle */}
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm border rounded-full px-4 py-2">
            <Badge variant={isDemo ? "default" : "outline"} className="flex items-center gap-1">
              {isDemo ? <TestTube className="h-3 w-3" /> : <Zap className="h-3 w-3" />}
              {isDemo ? "Demo Mode" : "Live API"}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsDemo(!isDemo)}
              className="h-6 px-2 text-xs"
            >
              Switch to {isDemo ? "Live API" : "Demo"}
            </Button>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Brain className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Electronix AI
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Advanced sentiment analysis powered by transformer models. 
            {isDemo && <span className="block text-sm mt-2 text-primary">🎭 Currently running in demo mode with simulated AI responses</span>}
          </p>
        </div>

        {/* Main Analysis Card */}
        <Card className="max-w-4xl mx-auto shadow-card border-0">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl">
              <Sparkles className="h-6 w-6 text-primary" />
              Sentiment Analysis
            </CardTitle>
            <CardDescription>
              Enter your text below and click "Analyze" to detect sentiment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Input Section */}
            <div className="space-y-3">
              <label htmlFor="text-input" className="text-sm font-medium">
                Text to Analyze
              </label>
              <Textarea
                id="text-input"
                placeholder="Enter your text here... (e.g., 'I love this product!', 'This is terrible', etc.)"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[120px] resize-none text-base"
                maxLength={1000}
              />
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <span>{text.length}/1000 characters</span>
                <Button
                  onClick={handlePredict}
                  disabled={isLoading || !text.trim()}
                  className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="mr-2 h-4 w-4" />
                      Analyze Sentiment
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Results Section */}
            {result && (
              <div className="mt-8 p-6 rounded-lg border bg-card">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Analysis Results
                </h3>
                
                <div className="space-y-4">
                  {(() => {
                    const display = getSentimentDisplay(result);
                    const Icon = display.icon;
                    
                    return (
                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full bg-${display.bgColor}`}>
                            <Icon className={`h-5 w-5 text-${display.textColor}`} />
                          </div>
                          <div>
                            <p className="font-medium">Sentiment</p>
                            <p className={`text-lg font-bold text-${display.textColor}`}>
                              {display.label}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Confidence</p>
                          <Badge 
                            variant="secondary" 
                            className={`text-lg font-bold bg-${display.bgColor} text-${display.textColor} border-${display.textColor}/20`}
                          >
                            {display.confidence}%
                          </Badge>
                        </div>
                      </div>
                    );
                  })()}
                  
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p><strong>Model:</strong> Hugging Face Transformer (Binary Classification)</p>
                    <p><strong>Text Length:</strong> {text.length} characters</p>
                    <p><strong>Processing Time:</strong> Real-time</p>
                  </div>
                </div>
              </div>
            )}

            {/* Examples Section */}
            <div className="mt-8 p-6 rounded-lg bg-accent/30">
              <h4 className="font-semibold mb-3 text-accent-foreground">Try these examples:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  "I absolutely love this new feature!",
                  "This product is terrible and disappointing.",
                  "The weather today is quite pleasant.",
                  "I'm feeling frustrated with the slow service.",
                ].map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setText(example)}
                    className="text-left p-3 rounded-md bg-card hover:bg-muted/50 transition-colors text-sm border"
                  >
                    "{example}"
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12 space-y-4">
          <Button variant="outline" asChild>
            <Link to="/docs">
              <BookOpen className="h-4 w-4 mr-2" />
              API Documentation
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SentimentAnalysis;