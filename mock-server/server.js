const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Twilio client if credentials exist in .env
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try {
    const twilio = require('twilio');
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log('✅ Twilio Client Initialized for Real SMS/WhatsApp Dispatch!');
  } catch (e) {
    console.log('⚠️ Twilio package not found or initialization failed. Falling back to simulated dispatch.');
  }
}

// Persistent JSON File Database Path
const dbFilePath = path.join(__dirname, 'db.json');

function loadDatabase() {
  if (fs.existsSync(dbFilePath)) {
    try {
      return JSON.parse(fs.readFileSync(dbFilePath, 'utf8'));
    } catch (e) {
      console.error('Error reading db.json, re-initializing.');
    }
  }
  
  const initialDb = {
    accounts: {
      'ACC-88392': {
        account_id: 'ACC-88392',
        customer_name: 'Rahul Sharma',
        phone: process.env.TARGET_PHONE_NUMBER || '+91-9876543210',
        loan_type: 'Personal Loan',
        overdue_amount: 8499,
        dpd: 12,
        valid_verification_codes: ['1234', '1995']
      }
    },
    ptp_records: [],
    dispositions: [],
    escalations: []
  };

  fs.writeFileSync(dbFilePath, JSON.stringify(initialDb, null, 2));
  return initialDb;
}

function saveDatabase(db) {
  fs.writeFileSync(dbFilePath, JSON.stringify(db, null, 2));
}

// Root GET Endpoint for browser visits
app.get('/', (req, res) => {
  res.status(200).send(`
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; padding: 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
      <h2 style="color: #4F46E5;">🚀 Kapture Finance Voice AI Webhook Server</h2>
      <p style="color: #374151;">The 24/7 webhook server is live and accepting POST requests from Vapi.</p>
      <ul>
        <li><b>Webhook Target:</b> <code>POST /webhook</code></li>
        <li><b>Health Status:</b> <a href="/health">/health</a></li>
        <li><b>DB State Inspector:</b> <a href="/api/db-state">/api/db-state</a></li>
      </ul>
    </div>
  `);
});

app.get('/webhook', (req, res) => {
  res.status(200).send(`
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; padding: 20px;">
      <h3 style="color: #4F46E5;">Webhook Endpoint Active</h3>
      <p>This route receives HTTP <b>POST</b> tool calls from Vapi for identity verification, PTP logging, payment link dispatch, and call dispositions.</p>
    </div>
  `);
});

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    mode: 'REALTIME',
    timestamp: new Date().toISOString(),
    service: 'Kapture Collections Voicebot Webhook Server'
  });
});

// Helper function to process individual tool execution logic
async function executeToolLogic(name, args) {
  console.log(`\n[REALTIME TOOL EXECUTION] Function: "${name}"`);
  console.log(`[ARGUMENTS]:`, JSON.stringify(args, null, 2));

  const db = loadDatabase();
  let result = {};

  switch (name) {
    case 'verify_customer': {
      const { account_id, verification_code } = args;
      const account = db.accounts[account_id] || db.accounts['ACC-88392'];
      
      const isMatch = account && account.valid_verification_codes.includes(String(verification_code).trim());
      
      if (isMatch) {
        result = {
          verified: true,
          customer_name: account.customer_name,
          account_id: account.account_id,
          message: "Identity verified successfully. Proceed to state overdue EMI details."
        };
      } else {
        result = {
          verified: false,
          message: "Verification failed. Incorrect code or birth year provided."
        };
      }
      break;
    }

    case 'log_promise_to_pay': {
      const { account_id, ptp_date, amount } = args;
      const ptp_id = `PTP-${Math.floor(100000 + Math.random() * 900000)}`;
      
      const ptpRecord = {
        ptp_id,
        account_id: account_id || 'ACC-88392',
        ptp_date,
        amount: amount || 8499,
        created_at: new Date().toISOString()
      };
      
      db.ptp_records.push(ptpRecord);
      saveDatabase(db);
      
      result = {
        success: true,
        ptp_id,
        confirmed_date: ptp_date,
        amount: ptpRecord.amount,
        message: `Promise-to-Pay logged successfully for ${ptp_date}.`
      };
      break;
    }

    case 'send_payment_link': {
      const { account_id, channel = 'SMS' } = args;
      const account = db.accounts[account_id] || db.accounts['ACC-88392'];
      const targetPhone = account.phone;
      const linkId = `LINK-${Math.floor(1000 + Math.random() * 9000)}`;
      const paymentUrl = `https://pay.kapturefinance.com/pay/${linkId}`;
      const messageBody = `Hello ${account.customer_name}, please use this link to clear your Kapture Finance overdue EMI of ₹${account.overdue_amount}: ${paymentUrl}`;

      let realDispatchSuccess = false;

      // Real Twilio SMS / WhatsApp dispatch if configured
      if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
        try {
          const fromNumber = channel === 'WhatsApp' ? `whatsapp:${process.env.TWILIO_PHONE_NUMBER}` : process.env.TWILIO_PHONE_NUMBER;
          const toNumber = channel === 'WhatsApp' ? `whatsapp:${targetPhone}` : targetPhone;

          const msgRes = await twilioClient.messages.create({
            body: messageBody,
            from: fromNumber,
            to: toNumber
          });

          console.log(`📲 [REAL SMS SENT] SID: ${msgRes.sid} to ${targetPhone}`);
          realDispatchSuccess = true;
        } catch (twErr) {
          console.error(`❌ Twilio SMS dispatch error:`, twErr.message);
        }
      }

      result = {
        success: true,
        channel,
        payment_url: paymentUrl,
        real_sms_sent: realDispatchSuccess,
        message: realDispatchSuccess 
          ? `Real SMS dispatched to ${targetPhone} via Twilio!`
          : `Payment link generated (${paymentUrl}) for ${targetPhone}.`
      };
      break;
    }

    case 'escalate_to_agent': {
      const { account_id, reason, notes } = args;
      const escalation_id = `ESC-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const escalationRecord = {
        escalation_id,
        account_id: account_id || 'ACC-88392',
        reason,
        notes: notes || '',
        timestamp: new Date().toISOString()
      };
      
      db.escalations.push(escalationRecord);
      saveDatabase(db);
      
      result = {
        success: true,
        escalation_id,
        status: "TRANSFERRED_TO_QUEUE",
        message: `Call handoff initiated to human resolution queue (Reason: ${reason}).`
      };
      break;
    }

    case 'mark_disposition': {
      const { account_id, status, notes } = args;
      
      const dispositionRecord = {
        account_id: account_id || 'ACC-88392',
        status,
        notes: notes || '',
        timestamp: new Date().toISOString()
      };
      
      db.dispositions.push(dispositionRecord);
      saveDatabase(db);
      
      result = {
        success: true,
        disposition_logged: status,
        notes: dispositionRecord.notes,
        timestamp: dispositionRecord.timestamp
      };
      break;
    }

    default: {
      result = {
        success: false,
        message: `Unknown function '${name}' requested.`
      };
    }
  }

  console.log(`[RESULT]:`, JSON.stringify(result, null, 2));
  return result;
}

// Primary Webhook Endpoint for Vapi Tool Calls
app.post('/webhook', async (req, res) => {
  const payload = req.body;
  console.log(`\n========================================`);
  console.log(`[WEBHOOK RECEIVED] ${new Date().toISOString()}`);

  if (payload && payload.message && payload.message.type === 'tool-calls') {
    const toolCalls = payload.message.toolCalls || [];
    const results = await Promise.all(toolCalls.map(async call => {
      const funcName = call.function.name;
      const funcArgs = call.function.arguments || {};
      const resultObj = await executeToolLogic(funcName, funcArgs);

      return {
        toolCallId: call.id,
        result: JSON.stringify(resultObj)
      };
    }));

    return res.status(200).json({ results });
  }

  if (payload && payload.function && payload.function.name) {
    const funcName = payload.function.name;
    const funcArgs = payload.function.arguments || {};
    const resultObj = await executeToolLogic(funcName, funcArgs);

    return res.status(200).json(resultObj);
  }

  return res.status(200).json({ status: 'acknowledged' });
});

// Endpoint to view database state in browser
app.get('/api/db-state', (req, res) => {
  res.status(200).json(loadDatabase());
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`Kapture Finance Realtime Webhook Server Running`);
  console.log(`Listening on http://localhost:${PORT}`);
  console.log(`Webhook URL: http://localhost:${PORT}/webhook`);
  console.log(`Health URL:  http://localhost:${PORT}/health`);
  console.log(`DB State:    http://localhost:${PORT}/api/db-state`);
  console.log(`======================================================\n`);
});
