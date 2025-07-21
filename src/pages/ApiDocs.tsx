import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, Globe, Cpu, Zap, FileText, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const ApiDocs = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to App
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">API Documentation</h1>
            <p className="text-muted-foreground">Electronix AI Sentiment Analysis Service</p>
          </div>
        </div>

        <div className="grid gap-6">
          {/* Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                API Overview
              </CardTitle>
              <CardDescription>
                RESTful API for binary sentiment analysis using Hugging Face Transformers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Base URL</h4>
                  <code className="bg-muted px-2 py-1 rounded text-sm">http://localhost:8000</code>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Content-Type</h4>
                  <code className="bg-muted px-2 py-1 rounded text-sm">application/json</code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Endpoints */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Endpoints
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Predict Endpoint */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="default" className="bg-green-500">POST</Badge>
                  <code className="text-lg font-mono">/predict</code>
                </div>
                
                <p className="mb-4 text-muted-foreground">
                  Analyzes the sentiment of provided text and returns prediction with confidence score.
                </p>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Request Body</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "text": "I love this product!"
}`}
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Response</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "label": "positive",
  "score": 0.9876
}`}
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Response Fields</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <code className="bg-muted px-2 py-1 rounded text-sm">label</code>
                        <span className="text-sm text-muted-foreground">
                          string - Either "positive" or "negative"
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="bg-muted px-2 py-1 rounded text-sm">score</code>
                        <span className="text-sm text-muted-foreground">
                          float - Confidence score between 0 and 1
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Health Check */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary" className="bg-blue-500 text-white">GET</Badge>
                  <code className="text-lg font-mono">/health</code>
                </div>
                
                <p className="mb-4 text-muted-foreground">
                  Health check endpoint to verify service status.
                </p>

                <div>
                  <h4 className="font-semibold mb-2">Response</h4>
                  <pre className="bg-muted p-3 rounded text-sm">
{`{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2024-01-15T10:30:00Z"
}`}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error Handling */}
          <Card>
            <CardHeader>
              <CardTitle>Error Handling</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-semibold mb-2">400 Bad Request</h4>
                  <pre className="bg-muted p-3 rounded text-sm">
{`{
  "error": "Invalid input",
  "message": "Text field is required"
}`}
                  </pre>
                </div>

                <div className="border rounded-lg p-4">
                  <h4 className="font-semibold mb-2">500 Internal Server Error</h4>
                  <pre className="bg-muted p-3 rounded text-sm">
{`{
  "error": "Model error",
  "message": "Failed to load model weights"
}`}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Backend Implementation Guide */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5" />
                Backend Implementation
              </CardTitle>
              <CardDescription>
                Python FastAPI implementation with Hugging Face Transformers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Required Dependencies</h4>
                  <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`# requirements.txt
fastapi==0.104.1
uvicorn==0.24.0
transformers==4.35.2
torch==2.1.1
pydantic==2.5.0
numpy==1.24.3
scikit-learn==1.3.2`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Recommended Model</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Use any binary classification model from Hugging Face Hub:
                  </p>
                  <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                    <li><code>cardiffnlp/twitter-roberta-base-sentiment-latest</code></li>
                    <li><code>nlptown/bert-base-multilingual-uncased-sentiment</code></li>
                    <li><code>distilbert-base-uncased-finetuned-sst-2-english</code></li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Docker Configuration</h4>
                  <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`# docker-compose.yml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./model:/app/model
    environment:
      - MODEL_PATH=/app/model
  
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend`}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fine-tuning CLI */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Fine-tuning CLI
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Usage</h4>
                  <pre className="bg-muted p-3 rounded text-sm">
{`python finetune.py -data data.jsonl -epochs 3 -lr 3e-5`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Data Format (data.jsonl)</h4>
                  <pre className="bg-muted p-3 rounded text-sm">
{`{"text": "Great product!", "label": "positive"}
{"text": "Terrible service", "label": "negative"}
{"text": "Amazing experience!", "label": "positive"}`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">CLI Arguments</h4>
                  <div className="space-y-2 text-sm">
                    <div><code>-data</code> - Path to JSONL training data</div>
                    <div><code>-epochs</code> - Number of training epochs (default: 3)</div>
                    <div><code>-lr</code> - Learning rate (default: 3e-5)</div>
                    <div><code>-batch_size</code> - Batch size (default: 16)</div>
                    <div><code>-output</code> - Output directory (default: ./model)</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ApiDocs;