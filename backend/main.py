from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
import os
from datetime import datetime
import json

app = FastAPI(title="Text Generation API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class GenerationRequest(BaseModel):
    prompt: str
    max_length: int = 100
    temperature: float = 0.7
    top_p: float = 0.9
    writing_mode: str = "blog"
    tone: str = "neutral"

class GenerationResponse(BaseModel):
    generated_text: str
    word_count: int
    char_count: int
    timestamp: str
    id: str

# Initialize model and tokenizer
MODEL_NAME = "gpt2"  # Update this with your actual model name/path
device = "cuda" if torch.cuda.is_available() else "cpu"

try:
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModelForCausalLM.from_pretrained(MODEL_NAME).to(device)
    tokenizer.pad_token = tokenizer.eos_token
    print("Model and tokenizer loaded successfully")
except Exception as e:
    print(f"Error loading model: {e}")
    tokenizer = None
    model = None

# In-memory storage for history (replace with a database in production)
generation_history = {}

@app.post("/generate")
async def generate_text(request: GenerationRequest):
    if not tokenizer or not model:
        error_msg = "Model not loaded. Please check if the model and tokenizer were initialized correctly."
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)
    
    try:
        print(f"Received generation request with prompt: {request.prompt[:100]}...")
        
        # Prepare input
        try:
            inputs = tokenizer(request.prompt, return_tensors="pt", padding=True, truncation=True, max_length=512).to(device)
            print("Input tokenized successfully")
        except Exception as e:
            error_msg = f"Error tokenizing input: {str(e)}"
            print(error_msg)
            raise HTTPException(status_code=400, detail=error_msg)
        
        # Generate text
        try:
            with torch.no_grad():
                outputs = model.generate(
                    input_ids=inputs.input_ids,
                    attention_mask=inputs.attention_mask,
                    max_length=min(request.max_length, 1024),  # Limit max length to prevent OOM
                    temperature=max(0.1, min(2.0, request.temperature)),  # Clamp temperature
                    top_p=max(0.1, min(1.0, request.top_p)),  # Clamp top_p
                    do_sample=True,
                    pad_token_id=tokenizer.eos_token_id,
                    num_return_sequences=1
                )
                
                # Decode the generated text
                generated_text = tokenizer.decode(outputs[0], skip_special_tokens=True)
                print(f"Generated {len(generated_text)} characters")
                
                # Create response dictionary directly
                response_data = {
                    "generated_text": generated_text,
                    "generatedText": generated_text,  # Add both formats for compatibility
                    "word_count": len(generated_text.split()),
                    "char_count": len(generated_text),
                    "timestamp": datetime.utcnow().isoformat(),
                    "id": datetime.utcnow().strftime("%Y%m%d%H%M%S")
                }
                
                # Store in history
                generation_history[response_data["id"]] = response_data
                
                return response_data
                
        except Exception as e:
            error_msg = f"Error during text generation: {str(e)}"
            print(error_msg)
            raise HTTPException(status_code=500, detail=error_msg)
            
    except Exception as e:
        error_msg = f"Unexpected error: {str(e)}"
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history", response_model=List[GenerationResponse])
async def get_history():
    return list(generation_history.values())

@app.get("/history/{history_id}", response_model=GenerationResponse)
async def get_history_item(history_id: str):
    if history_id not in generation_history:
        raise HTTPException(status_code=404, detail="Item not found")
    return generation_history[history_id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
