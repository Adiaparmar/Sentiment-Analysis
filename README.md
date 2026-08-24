# Emotion Detection API & Web App

This is a complete sentiment analysis and emotion detection application. It uses a custom BiGRU (Bidirectional Gated Recurrent Unit) deep learning model to predict the underlying emotion in a given text. The backend is built with FastAPI, and it features a beautifully animated, responsive, glassmorphism-style frontend.

## Features

*   **Deep Learning Model**: Utilizes a pre-trained BiGRU model to classify text into 6 emotions: Sadness, Joy, Love, Anger, Fear, and Surprise.
*   **FastAPI Backend**: A lightweight, high-performance API that serves the model predictions and handles the static frontend files.
*   **Modern Frontend**: A beautiful glassmorphism-themed UI with fluid animations, built with HTML, CSS, and vanilla JavaScript.
*   **Real-time Analysis**: Get instant predictions and confidence scores along with probability distribution bars for all emotions.

## Project Structure

*   `main.py`: The FastAPI application, which manages the API endpoints and serves the static files. It also handles loading the Keras model and tokenizer on startup.
*   `Artifacts/`: Contains the pre-trained deep learning model (`BiGRU_Model.keras`) and tokenizer (`tokenizer.pkl`).
*   `static/`: Contains the frontend assets:
    *   `index.html`: The main web page structure.
    *   `style.css`: The modern styling and animations.
    *   `script.js`: The frontend logic to interact with the API and update the UI.

## Requirements

The project uses Python and requires several dependencies. Make sure you are using a virtual environment.

Required packages typically include:
*   `fastapi`
*   `uvicorn`
*   `tensorflow` (or `keras`)
*   `pydantic`
*   `numpy`

## How to Run

1.  **Activate your Virtual Environment**:
    Make sure your virtual environment is activated. On Windows, you can activate it using:
    ```bash
    .venv\Scripts\activate
    ```

2.  **Install Dependencies** (If you haven't already):
    Ensure all required packages are installed in your virtual environment. You may need to run `pip install -r requirements.txt` if you have one, or install them manually:
    ```bash
    pip install fastapi uvicorn tensorflow numpy
    ```

3.  **Start the Server**:
    Run the FastAPI application using Uvicorn:
    ```bash
    uvicorn main:app --reload
    ```

4.  **Access the Application**:
    Open your web browser and navigate to `http://127.0.0.1:8000/`. You will see the beautiful user interface where you can enter text and analyze its emotion!

## API Endpoints

*   `GET /`: Serves the main web UI.
*   `GET /health`: Returns the server status and indicates if the model is loaded successfully.
*   `POST /predict`: Accepts a JSON payload with `text` and returns the predicted emotion, confidence score, and all probability distributions.
