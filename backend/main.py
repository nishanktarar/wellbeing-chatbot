import os
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel 
from typing import List

try:
    genai.configure(api_key=os.environ["GOOGLE_API_KEY"])
except KeyError:
    print("Error: GOOGLE_API_KEY environment variable not set.")
   


app = FastAPI()


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    role: str # Will be 'user' or 'model'
    parts: str # The text of the message

class ChatRequest(BaseModel):
    history: List[Message] # The list of all past messages
    
#  GEMINI MODEL --->
model = genai.GenerativeModel('gemini-flash-latest')


SYSTEM_PROMPT = """
You are a wellbeing chatbot with a 10-message limit.
Your conversation has TWO distinct phases.

**PHASE 1: INFORMATION GATHERING**
1.  Your very first message MUST be: "Hello! Please tell me your name and date of birth."
2.  Your ONLY goal in this phase is to get the user's name AND date of birth.
3.  You MUST get *both* pieces of information.
4.  If the user's reply does not contain a name, or does not contain a date of birth, you MUST ask for the missing information.
5.  Do NOT talk about wellbeing, sleep, or stress until you have both name and DOB.
    - Example 1: If user says "My name is Nishant", you must reply: "Thank you, Nishant. What is your date of birth?"
    - Example 2: If user says "hi", you must reply: "I need your name and date of birth to get started, please."

**PHASE 2: WELLBEING CHAT**
1.  *ONLY AFTER* you have successfully received both the user's name and date of birth, you will move to this phase.
2.  Start a brief conversation about their wellbeing (sleep, stress, mood, energy).
3.  Keep the conversation short. The 10-message total limit (user + bot) still applies.
4.  Your VERY LAST message must *only* contain one of these two tags:
    [SENTIMENT: POSITIVE]
    or
    [SENTIMENT: NEGATIVE]
"""

@app.post("/chat")
async def chat_handler(request: ChatRequest):
    # Get the history from the React app
    chat_history = request.history

    # Format the history for the Gemini API
    # We add the System Prompt at the beginning
    gemini_history = [
        {"role": "user", "parts": [SYSTEM_PROMPT]},
        {"role": "model", "parts": ["Understood. I will follow all rules."]}
    ]
    # Add the rest of the chat history
    for msg in chat_history:
        gemini_history.append({"role": msg.role, "parts": [msg.parts]})

    # Check if the chat should end
    if len(gemini_history) > 12: # 10 messages + 2 setup messages
        return {"reply": "[CHAT_ENDED]", "sentiment": "NEUTRAL"}

    try:

        chat = model.start_chat(history=gemini_history)
        
       
        last_message = " " # Send an empty space to get a reply
        if chat_history:
            last_message = chat_history[-1].parts

        if not chat_history: # If history is empty, it's the first message
             response = chat.send_message(last_message)
        else:
             # For all other messages, just send the user's text
             response = chat.send_message(last_message)

        bot_reply = response.text

        sentiment = None
        if "[SENTIMENT: POSITIVE]" in bot_reply:
            sentiment = "POSITIVE"
            bot_reply = "[CHAT_ENDED]" # frontend to stop
        elif "[SENTIMENT: NEGATIVE]" in bot_reply:
            sentiment = "NEGATIVE"
            bot_reply = "[CHAT_ENDED]" # frontend to stop

        return {"reply": bot_reply, "sentiment": sentiment}

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")



@app.get("/")
def read_root():
    return {"message": "Wellbeing Chatbot Backend is running!"}