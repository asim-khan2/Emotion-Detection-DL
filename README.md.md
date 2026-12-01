# 🎭 Emotion Detection API & Web Application

A Deep Learning-powered web application and REST API built with **FastAPI** and **TensorFlow/Keras** that detects human emotions from text in real time using a Bidirectional GRU (**BiGRU**) neural network.

---

## 📋 Table of Contents
- [Overview](#-overview)
- [Supported Emotions](#-supported-emotions)
- [Dataset](#-dataset)
- [Model Architecture & Performance](#-model-architecture--performance)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [API Endpoints](#-api-endpoints)

---

## 🌟 Overview
This application takes raw text input, cleans and preprocesses it, tokenizes and pads the sequence to a fixed length, and passes it through a pre-trained **BiGRU** model to classify the underlying emotion along with confidence scores for all supported categories.

---

## 😊 Supported Emotions
The model classifies input text into **6 distinct emotion categories**:

| Emotion | Emoji |
| :--- | :---: |
| **Sadness**   | 😢 |
| **Joy**       | 😄 |
| **Love**      | ❤️ |
| **Anger**     | 😠 |
| **Fear**      | 😨 |
| **Surprise**  | 😲 |

---

## 📊 Dataset
The model was trained on the **Emotions Dataset for NLP** (commonly sourced from Kaggle / Hugging Face `dair-ai/emotion`), which consists of English Twitter messages labeled with six basic emotions: *sadness, joy, love, anger, fear,* and *surprise*.

* *(Note: Update this section if you used a custom dataset or specific train/validation/test split sizes, e.g., 16,000 training samples, 2,000 validation samples, 2,000 test samples).*

---

## 🧠 Model Architecture & Performance
* **Model Type:** Bidirectional Gated Recurrent Unit (**BiGRU**)
* **Max Sequence Length:** `50` tokens (post-padded & post-truncated)
* **Text Preprocessing:** Lowercasing, apostrophe removal, special character/punctuation stripping, and whitespace normalization.
* **Model Accuracy:** **[Insert Your Accuracy Here, e.g., 92.8%]** *(Update with your exact validation/test accuracy)*

---

## 📁 Project Structure
```text
├── Artifacts/
│   ├── BiGRU_model.keras      # Pre-trained Keras BiGRU model
│   └── tokenizer.pkl          # Fitted Keras Tokenizer
├── static/
│   ├── index.html             # Frontend UI homepage
│   └── about.html             # About page
├── main.py                    # FastAPI application & inference logic
└── README.md                  # Project documentation
```

---

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd <your-project-directory>
   ```

2. **Create a virtual environment (optional but recommended):**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install fastapi uvicorn tensorflow keras numpy pydantic
   ```

4. **Run the FastAPI server:**
   ```bash
   uvicorn main:app --reload
   ```

5. **Access the application:**
   * **Web UI:** Open `http://127.0.0.1:8000/` in your browser.
   * **Interactive API Docs (Swagger UI):** Open `http://127.0.0.1:8000/docs`.

---

## 🔌 API Endpoints

### 1. Predict Emotion
* **URL:** `/predict`
* **Method:** `POST`
* **Request Body:**
  ```json
  {
    "text": "I feel so happy and excited"
  }
  ```
* **Response:**
  ```json
  {
    "text": "I feel so happy and excited",
    "predicted_emotion": "joy",
    "confidence": 0.9854,
    "all_probabilites": {
      "sadness": 0.0012,
      "joy": 0.9854,
      "love": 0.0089,
      "anger": 0.0015,
      "fear": 0.0010,
      "surprise": 0.0020
    }
  }
  ```

### 2. Health Check
* **URL:** `/health`
* **Method:** `GET`
* **Response:**
  ```json
  {
    "status": "Server is running",
    "model_loaded": true
  }
  ```

### 3. Web Pages
* `GET /` — Serves the main web interface (`static/index.html`).
* `GET /about` — Serves the about page (`static/about.html`).