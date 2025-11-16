# Wellbeing Chatbot (React + FastAPI)

> A full-stack chatbot application built with a React frontend and a FastAPI (Python) backend, using Google's Gemini LLM. This project was created for an assignment to build and deploy a full-stack AI application.

## 📊 System Flow Diagram

This diagram shows how the application works when running locally or on a full-stack deployment.

```
[User] → [React Frontend (UI)] → [FastAPI Backend (Server)] → [Google Gemini LLM]
```

---

## 📋 Features

* **Full-Screen Chat UI:** A clean, modern, and responsive chat interface.
* **Real-time Conversation:** Uses Google's Gemini LLM (via the `gemini-flash-latest` model) for a dynamic conversation.
* **Intelligent Validation:** The bot will not proceed until it has collected the user's name and date of birth.
* **10-Message Limit:** The conversation automatically stops after 10 dialogues (user + bot combined).
* **Sentiment Analysis:** At the end of the chat, the bot concludes the user's overall sentiment (Positive or Negative).
* **Internet Connectivity Check:** The chat input is automatically disabled and a warning message appears if the user's internet connection drops.

---

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Vite
* **Backend:** FastAPI, Python, Uvicorn
* **LLM:** Google Gemini
* **Deployment:**
    * **Frontend:** GitHub Pages
    * **Backend:** The backend is not currently deployed. It is container-ready with a `Dockerfile` for deployment on services like GCP Cloud Run or Render.

---

## 🏃 How to Run Locally

You must run both the backend and frontend servers simultaneously in two separate terminals.

### Prerequisites

* Node.js & npm
* Python 3.7+ & pip
* A Google Gemini API Key (get one from [Google AI Studio](https://aistudio.google.com/))

### 1. Backend Server (FastAPI)

```bash
# 1. Clone the repo and navigate to the backend folder
git clone [https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git](https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git)
cd YOUR_REPO_NAME/backend

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Set your API Key
# For Windows (PowerShell):
$env:GOOGLE_API_KEY = "YOUR_API_KEY_HERE"
# For Mac/Linux:
# export GOOGLE_API_KEY="YOUR_API_KEY_HERE"

# 4. Run the server
python -m uvicorn main:app --reload

# > Your backend is now running on [http://127.0.0.1:8000](http://127.0.0.1:8000)
```

### 2. Frontend Server (React)

```bash
# 1. In a *new* terminal, navigate to the frontend folder
cd YOUR_REPO_NAME/frontend

# 2. Install Node.js dependencies
npm install

# 3. Run the app
npm run dev

# > Your frontend is now running on http://localhost:5173
# > Open http://localhost:5173 in your browser to use the app.
```

---

## 📖 Key Functionality Explained

This section addresses specific requirements from the assignment brief.

### 1. How the Connectivity Check Works

The React application implements an internet connectivity check using built-in browser APIs.

1.  **Initial State:** On first load, the app uses `navigator.onLine` to determine the user's current connection status.
2.  **Event Listeners:** `useEffect` hooks are used to attach `online` and `offline` event listeners to the global `window` object.
3.  **State Management:** A React state (`isOnline`) is updated by these event listeners.
4.  **UI Response:** The chat input and send button are programmatically `disabled` when the `isOnline` state is `false`. A warning message is also rendered to inform the user.

### 2. How the Widget Embedding Works

The React widget is a self-contained application. To meet the requirement of being embeddable in any HTML or PHP page, it can be deployed and then loaded using an `<iframe>`.

This method isolates the widget's styles and scripts from the parent page, making it universally compatible.

#### Example (HTML or PHP file)

```
html
<!DOCTYPE html>
<html>
<head>
  <title>Widget Demo Page</title>
</head>
<body>
  <h1>My Website</h1>
  <p>Here is the chatbot embedded below:</p>

  <iframe
    src="https://YOUR_USERNAME.github.io/YOUR_REPO_NAME"
    width="400"
    height="600"
    style="border: 1px solid #ccc; border-radius: 8px;"
    title="Wellbeing Chatbot">
  </iframe>

</body>
</html>
```
