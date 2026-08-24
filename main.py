from fastapi import FastAPI
from pydantic import BaseModel, Field
import numpy as np


# Constraints - Model Path, Tokenizer Path, Max Seq Length, Emotion Labels, Emotion EMojis

MODEL_PATH = "Artifacts/BiGRU_Model.keras"
TOKENIZER_PATH = "Artifacts/tokenizer.pkl"
MAX_SEQ_LENGTH = 50
EMOTION_LABELS = ["sadness", "joy", "love", "anger", "fear", "surprise"]
EMOTION_EMOJIS = ["😢", "😊", "❤️", "😡", "😨", "😲"]

import re
def preprocess_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"'", "", text)
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


# Request and Response Schemas
class TextInput(BaseModel):
  text : str = Field(
    ...,
    min_length=1,
    max_length=2000,
    description="The sentence to analyze",
    json_schema_extra={
        "example": "I am so happy today!"
    }
  )

class PredictionResponse(BaseModel):
  text : str
  predicted_emotion : str
  confidence : float
  all_probabilities : dict[str, float]

class HealthResponse(BaseModel):
  status : str
  model_loaded: bool


# Model loading and lifespan management
# Load the model and tokenizer once the server start and keep them in memory for future requests
from keras.models import load_model
import pickle
from contextlib import asynccontextmanager

dl_model = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
  print ("Loading model and tokenizer...")
  dl_model["BiGRU"] = load_model(MODEL_PATH)
  with open(TOKENIZER_PATH, 'rb') as f:
    dl_model["Tokenizer"] = pickle.load(f)
  print ("Model and tokenizer loaded successfully.")
  yield
  dl_model.clear()


# Mount the static files to the FastAPI app
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi import HTTPException

app = FastAPI(lifespan=lifespan, title="Emotion Detection API", description="An API to detect emotions from text using a BiGRU model.", version="1.0.0")

app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"]
)

app.mount("/static", StaticFiles(directory="static"), name="static")


# API Endpoint
from tensorflow.keras.preprocessing.sequence import pad_sequences
from tensorflow.keras.preprocessing.text import Tokenizer

@app.get('/', include_in_schema=False)
def serve_ui():
  return FileResponse('static/index.html')

@app.get('/health', response_model=HealthResponse)
def health_check():
  return HealthResponse(status="Server is running", model_loaded=bool(dl_model))

@app.post('/predict', response_model=PredictionResponse)
def predict_emotion(text_input: TextInput):
  BiGRU_model = dl_model.get("BiGRU")
  tokenizer_model = dl_model.get("Tokenizer")

  if BiGRU_model is None or tokenizer_model is None:
    raise HTTPException(status_code=503, detail="Model or tokenizer not loaded")

  cleaned_text = preprocess_text(text_input.text)

  tokenized_text = tokenizer_model.texts_to_sequences([cleaned_text])
  padded_sequence = pad_sequences(tokenized_text, maxlen=MAX_SEQ_LENGTH, padding='post', truncating='post')

  probabilities = BiGRU_model.predict(padded_sequence)[0]
  top_emotion_index = int(np.argmax(probabilities))
  all_probabilities = {
         label: float(prob) for prob, label in zip(probabilities, EMOTION_LABELS)
  }

  return PredictionResponse(
    text=text_input.text,
    predicted_emotion=EMOTION_LABELS[top_emotion_index],
    confidence=float(probabilities[top_emotion_index]),
    all_probabilities=all_probabilities
  )
