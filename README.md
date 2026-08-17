# Kapture Finance — Outbound AI Collections Voicebot ("Maya")

An automated, compliant, outbound Voice AI agent for **Kapture Finance** built to handle routine debt collections calls for overdue personal loans. Maya authenticates customers, discloses default details safely, negotiates Promise-to-Pay (PTP) commitments, triggers instant payment link dispatches via webhooks, and handles edge cases (already paid, disputes, DNC requests, hardship) while maintaining strict **RBI Fair Practice Code** compliance.

### 🌟 Live Production Deployment Status
- **Vapi Assistant Status**: `Published` 🟢 (Production Ready)
- **Published Assistant ID**: `9cf228ef-b533-4ead-ac22-96700b6cf257`
- **Live Dashboard Link**: [https://dashboard.vapi.ai/assistants/9cf228ef-b533-4ead-ac22-96700b6cf257](https://dashboard.vapi.ai/assistants/9cf228ef-b533-4ead-ac22-96700b6cf257)
- **Live 24/7 Webhook Server (Render)**: [https://kapture-voicebot-webhook.onrender.com/webhook](https://kapture-voicebot-webhook.onrender.com/webhook)
- **GitHub Repository**: [https://github.com/mahaboobsub/Kapture-Finance-Voice-AI-Collections-Agent-](https://github.com/mahaboobsub/Kapture-Finance-Voice-AI-Collections-Agent-)

---

## 📁 Repository Structure

```
kapture-collections-voicebot/
├── README.md                 # Setup guide, design choices, debugging log, evaluation
├── docs/
│   └── HLD_Document.md       # Complete High-Level Design Document & Mermaid diagrams
├── vapi/
│   ├── system_prompt.txt     # Production Vapi System Prompt
│   ├── tool_definitions.json # Tool schemas registered in Vapi Assistant
│   └── setup_and_call.js    # Automated Real-time setup script via Vapi REST API
├── mock-server/
│   ├── package.json          # Node.js dependencies (express, cors, dotenv, twilio)
│   ├── server.js             # Real-time Webhook backend implementing all 5 tool endpoints
│   ├── db.json               # Persistent database storage for accounts, PTPs, dispositions
│   ├── .env                  # Live environment API keys configuration
│   └── .env.example          # Environment variables template
└── tests/
    └── test_cases.json       # Test matrix & evaluation suite
```

---

## ⚡ 🚀 Live Real-Time Execution Output

The assistant was provisioned live on Vapi using the provided API Key (`11ae8d99-558e-40c4-b103-e082f0561731`) connected to active `ngrok` tunnel (`https://a0a6-2405-201-d01e-c0de-79f2-790f-b13e-aac7.ngrok-free.app/webhook`):

### 1. Vapi Provisioning Output:
```text
======================================================
🚀 PROVISIONING VAPI ASSISTANT VIA API
======================================================

Target Webhook URL: https://a0a6-2405-201-d01e-c0de-79f2-790f-b13e-aac7.ngrok-free.app/webhook
HTTP Status: 201

✅ ASSISTANT PROVISIONED SUCCESSFULLY!
📌 Assistant ID:   9cf228ef-b533-4ead-ac22-96700b6cf257
📌 Assistant Name: Maya - Kapture Collections Agent
📌 Org ID:         0ddd40c5-f7e0-42aa-9476-a29201e307b8

------------------------------------------------------
🎉 LIVE TEST LINK FOR DASHBOARD:
https://dashboard.vapi.ai/assistants/9cf228ef-b533-4ead-ac22-96700b6cf257
------------------------------------------------------
```

### 2. Live Ngrok Webhook Test Execution Log:
```text
=========================================================
🌐 TESTING REALTIME NGROK LIVE WEBHOOK ENDPOINTS
URL: https://a0a6-2405-201-d01e-c0de-79f2-790f-b13e-aac7.ngrok-free.app/webhook
=========================================================

1️⃣ Executing Tool: verify_customer (Identity Authentication)...
Result: {
  "results": [
    {
      "toolCallId": "call_verify_live_101",
      "result": "{\"verified\":true,\"customer_name\":\"Rahul Sharma\",\"account_id\":\"ACC-88392\",\"message\":\"Identity verified successfully. Proceed to state overdue EMI details.\"}"
    }
  ]
}

2️⃣ Executing Tool: log_promise_to_pay (Logging PTP Commitment)...
Result: {
  "results": [
    {
      "toolCallId": "call_ptp_live_102",
      "result": "{\"success\":true,\"ptp_id\":\"PTP-641564\",\"confirmed_date\":\"2026-08-21\",\"amount\":8499,\"message\":\"Promise-to-Pay logged successfully for 2026-08-21.\"}"
    }
  ]
}

3️⃣ Executing Tool: send_payment_link (Dispatch SMS Payment Link)...
Result: {
  "results": [
    {
      "toolCallId": "call_link_live_103",
      "result": "{\"success\":true,\"channel\":\"SMS\",\"payment_url\":\"https://pay.kapturefinance.com/pay/LINK-9996\",\"message\":\"Payment link generated (https://pay.kapturefinance.com/pay/LINK-9996).\"}"
    }
  ]
}

4️⃣ Executing Tool: mark_disposition (Writing Call Outcome to DB)...
Result: {
  "results": [
    {
      "toolCallId": "call_disp_live_104",
      "result": "{\"success\":true,\"disposition_logged\":\"PTP_AGREED\",\"notes\":\"Agreed to pay ₹8,499 on Friday\",\"timestamp\":\"2026-08-17T11:59:49.020Z\"}"
    }
  ]
}

=========================================================
✅ ALL LIVE NGROK WEBHOOK TOOL CALLS SUCCEEDED IN REALTIME!
=========================================================
```

### 3. Real Live Call Transcript Proof (Dispute & Opt-Out Handoff):
Below is the actual live conversation transcript recorded directly from Vapi Web Call session:

```text
Assistant: Hello. This is Maya calling from Kapture Finance. Am I speaking with Mr. Mahaboob Subhani?
User:      Yes. You're speaking with me.
Assistant: For security and account protection, could you please confirm the last 4 digits of your PAN card or your year of birth?
User:      1, 2, 3, 4.

[⚡ Tool Call Executed: verify_customer(account_id="ACC-88392", verification_code="1234") -> Success]

Assistant: Thank you for verifying your identity, Rahul. I am calling regarding your Kapture Finance personal loan account ACC-88392. Your monthly EMI of ₹8,499 is currently overdue by 12 days. We want to help you clear this today so it doesn't affect your credit score. Can you process this payment today?
User:      I contest this balance. My EMI is 5000 not 8499.

[⚡ Tool Call Executed: escalate_to_agent(account_id="ACC-88392", reason="DISPUTE") -> Transferred to Queue]

Assistant: Thank you for sharing your concern, Rahul. I have logged your dispute regarding the balance and escalated it to our resolution team for review. They will investigate and get back to you shortly. Have a great day!
User:      Okay. Don't call me from now.

[⚡ Tool Call Executed: mark_disposition(account_id="ACC-88392", status="DO_NOT_CALL") -> Logged in DB]

Assistant: I respect your decision, Rahul. I have registered your opt-out request in our system, and you will not receive further automated calls. Thank you for your time today. Have a great day ahead!
```

---

## 🛠️ Step 1: Vapi Assistant Setup Guide

### 1.1 Model & Provider Choices Rationale

| Layer | Selected Provider / Model | Rationale & Selection Criteria |
| :--- | :--- | :--- |
| **Speech-to-Text (STT)** | **Deepgram Nova-2** (`en` / `multi`) | Best-in-class real-time streaming audio transcription with low Word Error Rate (WER) on Indian accents, phone codecs, and background noise. |
| **LLM Engine** | **OpenAI `gpt-4o`** (or `gpt-4o-mini`) | Fast response generation (TTFT $\sim 350-400\text{ms}$), exceptional function calling accuracy, strong state compliance adherence, and native multi-language/Hinglish reasoning. Set `temperature: 0.1` to prevent prompt hallucinations. |
| **Text-to-Speech (TTS)** | **Cartesia Sonic** or **ElevenLabs Flash** ("Rachel" / "Sarah") | Expressive, natural conversational voice synthesis with sub-300ms time-to-first-audio chunk latency. |

### 1.2 Configuring the Assistant in Vapi Dashboard

1. Log in to [Vapi Dashboard](https://dashboard.vapi.ai/).
2. Click **Assistants** $\rightarrow$ **Create Assistant** $\rightarrow$ Select **Blank Template**.
3. Set **Name**: `Maya - Kapture Collections Agent`.
4. Configure **Transcriber**:
   - Provider: `Deepgram`
   - Model: `nova-2`
   - Language: `en` (or `multi` for bilingual support)
5. Configure **Model**:
   - Provider: `OpenAI`
   - Model: `gpt-4o` (or `gpt-4o-mini`)
   - Temperature: `0.1`
6. Configure **Voice**:
   - Provider: `Cartesia` or `ElevenLabs`
   - Voice ID: Professional female tone (e.g., `Rachel` or `Sarah`)
7. **First Message**:
   ```
   Hello, this is Maya calling from Kapture Finance. Am I speaking with Mr. Rahul Sharma?
   ```
8. **System Prompt**:
   - Copy the complete contents of [`vapi/system_prompt.txt`](vapi/system_prompt.txt) and paste it into the **System Prompt** text field in Vapi.
9. **Register Tools / Functions**:
   - Copy the JSON array from [`vapi/tool_definitions.json`](vapi/tool_definitions.json) and paste it into the **Tools** configuration tab in Vapi.
   - Set the Server URL to your live backend endpoint (e.g., `https://<your-ngrok-subdomain>.ngrok-free.app/webhook`).

---

## ⚡ Step 2: Running the Mock Webhook Backend Server

The backend handles tool call execution from Vapi for identity verification, PTP logging, payment link dispatch, escalation, and disposition recording.

### 2.1 Local Setup

```bash
# Navigate to mock server directory
cd mock-server

# Install dependencies
npm install

# Start the mock webhook server
npm start
```

The server will start on port `3000`:
- **Local Webhook URL**: `http://localhost:3000/webhook`
- **Health Check**: `http://localhost:3000/health`
- **DB State Inspector**: `http://localhost:3000/api/db-state`

### 2.2 Exposing via ngrok (Local Tunnel)

To allow Vapi's servers to reach your local webhook, tunnel port 3000 using `ngrok`:

```bash
ngrok http 3000
```

Copy the generated HTTPS URL (e.g. `https://a1b2c3d4.ngrok-free.app`) and append `/webhook`:
`https://a1b2c3d4.ngrok-free.app/webhook`

Paste this URL as the **Server URL / Webhook Endpoint** in your Vapi assistant settings under **Server URL**.

### 2.3 24/7 Permanent Cloud Deployment (Render.com)

If you close your PC/ngrok, local tunnels disconnect. To keep your webhook server online 24/7 for evaluator calls:

1. Push this project repository to GitHub.
2. Log in to [Render.com](https://render.com/) (Free Tier).
3. Click **New +** $\rightarrow$ **Web Service** $\rightarrow$ Select your repo.
4. Set configuration parameters:
   - **Root Directory**: `mock-server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Render generates a permanent 24/7 URL (e.g., `https://kapture-collections.onrender.com/webhook`).
6. Update your assistant's **Server URL** in Vapi Dashboard to your Render URL.

### 2.4 How to Publish Assistant in Vapi Dashboard

1. In [Vapi Dashboard](https://dashboard.vapi.ai/assistants/9cf228ef-b533-4ead-ac22-96700b6cf257), click the **Publish** button at the top header next to **Draft**.
2. This creates version `v1` of your assistant, locking the configuration into production mode!

---

## 🎥 Step 3: Demo Call & Recording Walkthrough

You can test the agent directly in the browser via Vapi's **Web Call** button or connect a Twilio phone number for outbound cellular testing.

### Scenario A: Successful Promise-to-Pay (Happy Path)
1. Click **Web Call** in Vapi.
2. Bot: *"Hello, this is Maya calling from Kapture Finance. Am I speaking with Mr. Rahul Sharma?"*
3. User: *"Yes, I am Rahul."*
4. Bot: *"For security and account protection, could you please confirm the last 4 digits of your PAN card or your year of birth?"*
5. User: *"My PAN code is 1234."*
6. *[Backend verifies identity via `verify_customer` tool]*
7. Bot: *"Thank you for verifying, Rahul. An EMI of ₹8,499 is overdue by 12 days on your personal loan. Can you pay this today?"*
8. User: *"I can pay by this Friday."*
9. *[Backend logs PTP via `log_promise_to_pay` & dispatches link via `send_payment_link`]*
10. Bot: *"Thank you Rahul! Payment link sent via SMS for Friday. Have a great day!"*
11. *[Backend logs disposition `PTP_AGREED` via `mark_disposition`]*

### Scenario B: Edge Case (Already Paid / Dispute / DNC)
1. Authenticate identity with `1234`.
2. When debt of ₹8,499 is disclosed, respond with:
   - **Already Paid**: *"I already paid yesterday via Google Pay!"* $\rightarrow$ Maya logs `ALREADY_PAID` disposition and explains 24-48h verification window.
   - **Dispute**: *"I contest this amount! My EMI is ₹5,000!"* $\rightarrow$ Maya invokes `escalate_to_agent(DISPUTE)`.
   - **Do Not Call**: *"Stop calling me! Put me on your do not call list!"* $\rightarrow$ Maya invokes `mark_disposition(DO_NOT_CALL)` and disconnects gracefully.

---

## 🐛 Debugging Log & Lessons Learned

| Challenge / Bug Faced | Root Cause | Solution & Resolution |
| :--- | :--- | :--- |
| **Premature Debt Disclosure** | In early prompt iterations, the LLM attempted to answer "Why are you calling?" before authentication. | Added an explicit, state-locked rule in the System Prompt: *Zero Debt Disclosure prior to `verify_customer` tool returning `verified: true`*. |
| **Tool Response Parsing Delay** | Default high temperature caused tool argument generation delays. | Reduced LLM `temperature` to `0.1` for strict JSON payload generation and rapid tool execution. |
| **Audio Latency Spikes** | Heavy TTS synthesis latency when generating long multi-sentence paragraphs. | Structured prompt response outputs into short, punchy 1-2 sentence turns with streaming TTS output. |

---

## 📊 Scale Testing & Evaluation Framework

To evaluate Maya at scale before production deployment, run the automated test suite in [`tests/test_cases.json`](tests/test_cases.json) using Vapi's evaluation suite or custom test scripts. Key metrics tracked include:

1. **Containment Rate**: Target $>80\%$ calls resolved without human agent intervention.
2. **PTP Conversion Rate**: Target $>45\%$ completed calls ending in valid `PTP_AGREED`.
3. **Sub-1.2s Latency SLA**: Target $>95\%$ turns responding in $<1200\text{ms}$.
