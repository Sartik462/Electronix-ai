// Mock sentiment analysis for demo purposes
export interface SentimentResult {
  label: "positive" | "negative";
  score: number;
}

export const mockSentimentAnalysis = (text: string): SentimentResult => {
  // Simple keyword-based sentiment analysis for demo
  const positiveWords = [
    'love', 'great', 'amazing', 'excellent', 'fantastic', 'wonderful', 
    'good', 'best', 'perfect', 'awesome', 'beautiful', 'brilliant',
    'outstanding', 'superb', 'marvelous', 'pleasant', 'nice', 'happy',
    'delighted', 'satisfied', 'impressed', 'recommend'
  ];
  
  const negativeWords = [
    'hate', 'terrible', 'awful', 'bad', 'worst', 'horrible', 'disgusting',
    'disappointing', 'frustrated', 'angry', 'annoyed', 'upset', 'sad',
    'pathetic', 'useless', 'broken', 'slow', 'expensive', 'waste', 'poor',
    'disappointing', 'unsatisfied', 'regret'
  ];

  const lowerText = text.toLowerCase();
  
  let positiveScore = 0;
  let negativeScore = 0;
  
  // Count positive and negative words
  positiveWords.forEach(word => {
    if (lowerText.includes(word)) {
      positiveScore += 1;
    }
  });
  
  negativeWords.forEach(word => {
    if (lowerText.includes(word)) {
      negativeScore += 1;
    }
  });
  
  // Add some randomness for realism
  const randomFactor = 0.1;
  const baseConfidence = 0.7;
  
  if (positiveScore > negativeScore) {
    const confidence = Math.min(0.95, baseConfidence + (positiveScore * 0.1) + (Math.random() * randomFactor));
    return { label: "positive", score: confidence };
  } else if (negativeScore > positiveScore) {
    const confidence = Math.min(0.95, baseConfidence + (negativeScore * 0.1) + (Math.random() * randomFactor));
    return { label: "negative", score: confidence };
  } else {
    // Neutral or balanced - use text length and random factors
    const textLength = text.length;
    const lengthFactor = Math.min(textLength / 100, 0.3);
    const confidence = baseConfidence + lengthFactor + (Math.random() * randomFactor);
    
    // Slightly bias toward positive for neutral text
    const isPositive = Math.random() > 0.4;
    return { 
      label: isPositive ? "positive" : "negative", 
      score: Math.min(0.9, confidence) 
    };
  }
};

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));