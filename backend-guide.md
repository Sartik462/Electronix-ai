# Backend Implementation Guide for Electronix AI

This guide provides the complete Python backend implementation for the sentiment analysis assignment.

## Project Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── models.py
│   └── utils.py
├── model/
│   └── (fine-tuned weights saved here)
├── requirements.txt
├── Dockerfile
├── finetune.py
└── data.jsonl
```

## Implementation Files

### 1. requirements.txt
```
fastapi==0.104.1
uvicorn==0.24.0
transformers==4.35.2
torch==2.1.1
pydantic==2.5.0
numpy==1.24.3
scikit-learn==1.3.2
accelerate==0.24.1
datasets==2.14.6
```

### 2. app/main.py
```python
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import os
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Electronix AI Sentiment Analysis", version="1.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model variables
tokenizer = None
model = None

class PredictRequest(BaseModel):
    text: str

class PredictResponse(BaseModel):
    label: str
    score: float

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    timestamp: str

def load_model():
    """Load the sentiment analysis model"""
    global tokenizer, model
    
    try:
        model_path = "./model"
        
        # Check if fine-tuned model exists
        if os.path.exists(model_path) and os.listdir(model_path):
            logger.info("Loading fine-tuned model from ./model")
            tokenizer = AutoTokenizer.from_pretrained(model_path)
            model = AutoModelForSequenceClassification.from_pretrained(model_path)
        else:
            # Load pre-trained model
            model_name = "cardiffnlp/twitter-roberta-base-sentiment-latest"
            logger.info(f"Loading pre-trained model: {model_name}")
            tokenizer = AutoTokenizer.from_pretrained(model_name)
            model = AutoModelForSequenceClassification.from_pretrained(model_name)
        
        model.eval()
        logger.info("Model loaded successfully")
        
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        raise e

@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    load_model()

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        model_loaded=model is not None,
        timestamp=datetime.now().isoformat()
    )

@app.post("/predict", response_model=PredictResponse)
async def predict_sentiment(request: PredictRequest):
    """Predict sentiment for given text"""
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text field is required")
    
    if model is None or tokenizer is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Tokenize input
        inputs = tokenizer(
            request.text,
            return_tensors="pt",
            max_length=512,
            truncation=True,
            padding=True
        )
        
        # Make prediction
        with torch.no_grad():
            outputs = model(**inputs)
            probabilities = torch.nn.functional.softmax(outputs.logits, dim=-1)
            
        # Get prediction
        predicted_class = torch.argmax(probabilities, dim=-1).item()
        confidence = torch.max(probabilities).item()
        
        # Map to binary sentiment
        label = "positive" if predicted_class == 1 else "negative"
        
        return PredictResponse(label=label, score=confidence)
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail="Prediction failed")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### 3. finetune.py
```python
import argparse
import json
import torch
import numpy as np
from datasets import Dataset
from transformers import (
    AutoTokenizer, 
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer,
    DataCollatorWithPadding
)
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
import os
import random

def set_seeds(seed=42):
    """Set random seeds for reproducibility"""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)

def load_data(data_path):
    """Load training data from JSONL file"""
    data = []
    with open(data_path, 'r') as f:
        for line in f:
            data.append(json.loads(line.strip()))
    return data

def preprocess_data(data, tokenizer):
    """Preprocess data for training"""
    texts = [item['text'] for item in data]
    labels = [1 if item['label'] == 'positive' else 0 for item in data]
    
    encodings = tokenizer(
        texts,
        truncation=True,
        padding=True,
        max_length=512,
        return_tensors='pt'
    )
    
    dataset = Dataset.from_dict({
        'input_ids': encodings['input_ids'],
        'attention_mask': encodings['attention_mask'],
        'labels': labels
    })
    
    return dataset

def compute_metrics(eval_pred):
    """Compute metrics for evaluation"""
    predictions, labels = eval_pred
    predictions = np.argmax(predictions, axis=1)
    
    precision, recall, f1, _ = precision_recall_fscore_support(labels, predictions, average='binary')
    accuracy = accuracy_score(labels, predictions)
    
    return {
        'accuracy': accuracy,
        'f1': f1,
        'precision': precision,
        'recall': recall
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('-data', type=str, required=True, help='Path to training data (JSONL)')
    parser.add_argument('-epochs', type=int, default=3, help='Number of training epochs')
    parser.add_argument('-lr', type=float, default=3e-5, help='Learning rate')
    parser.add_argument('-batch_size', type=int, default=16, help='Batch size')
    parser.add_argument('-output', type=str, default='./model', help='Output directory')
    
    args = parser.parse_args()
    
    # Set seeds for reproducibility
    set_seeds(42)
    
    print("Loading data...")
    data = load_data(args.data)
    print(f"Loaded {len(data)} training examples")
    
    # Load tokenizer and model
    model_name = "cardiffnlp/twitter-roberta-base-sentiment-latest"
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(
        model_name, 
        num_labels=2
    )
    
    # Preprocess data
    dataset = preprocess_data(data, tokenizer)
    
    # Split data (80/20 train/eval)
    train_size = int(0.8 * len(dataset))
    train_dataset = dataset.select(range(train_size))
    eval_dataset = dataset.select(range(train_size, len(dataset)))
    
    print(f"Training on {len(train_dataset)} examples")
    print(f"Evaluating on {len(eval_dataset)} examples")
    
    # Training arguments
    training_args = TrainingArguments(
        output_dir=args.output,
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch_size,
        per_device_eval_batch_size=args.batch_size,
        learning_rate=args.lr,
        weight_decay=0.01,
        logging_dir=f'{args.output}/logs',
        logging_steps=10,
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="f1",
        greater_is_better=True,
        gradient_accumulation_steps=1,
        max_grad_norm=1.0,  # Gradient clipping
        lr_scheduler_type="linear",
        warmup_ratio=0.1,
        dataloader_num_workers=0,
        seed=42,
    )
    
    # Data collator
    data_collator = DataCollatorWithPadding(tokenizer=tokenizer)
    
    # Trainer
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        tokenizer=tokenizer,
        data_collator=data_collator,
        compute_metrics=compute_metrics,
    )
    
    print("Starting training...")
    trainer.train()
    
    # Save final model
    print(f"Saving model to {args.output}")
    trainer.save_model(args.output)
    tokenizer.save_pretrained(args.output)
    
    # Final evaluation
    eval_results = trainer.evaluate()
    print("Final evaluation results:")
    for key, value in eval_results.items():
        print(f"{key}: {value:.4f}")

if __name__ == "__main__":
    main()
```

### 4. Dockerfile
```dockerfile
FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY app/ ./app/
COPY finetune.py .

# Create model directory
RUN mkdir -p ./model

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 5. docker-compose.yml
```yaml
version: '3.8'

services:
  backend:
    build: 
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    volumes:
      - ./backend/model:/app/model
      - ./backend/data.jsonl:/app/data.jsonl
    environment:
      - PYTHONPATH=/app
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    depends_on:
      - backend
    environment:
      - REACT_APP_API_URL=http://localhost:8000

networks:
  default:
    name: electronix-ai
```

### 6. Sample data.jsonl
```jsonl
{"text": "I love this product!", "label": "positive"}
{"text": "This is amazing software!", "label": "positive"}
{"text": "Best purchase I ever made", "label": "positive"}
{"text": "Fantastic quality and service", "label": "positive"}
{"text": "Highly recommend to everyone", "label": "positive"}
{"text": "This product is terrible", "label": "negative"}
{"text": "Worst experience ever", "label": "negative"}
{"text": "Complete waste of money", "label": "negative"}
{"text": "Very disappointed with this", "label": "negative"}
{"text": "Poor quality and bad service", "label": "negative"}
```

## Usage Instructions

1. **Setup Backend:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Run Fine-tuning:**
   ```bash
   python finetune.py -data data.jsonl -epochs 3 -lr 3e-5
   ```

3. **Start API Server:**
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

4. **Using Docker:**
   ```bash
   docker-compose up --build
   ```

## API Endpoints

- `GET /health` - Health check
- `POST /predict` - Sentiment prediction

The API automatically loads fine-tuned weights from `./model/` if present, otherwise uses the pre-trained model.