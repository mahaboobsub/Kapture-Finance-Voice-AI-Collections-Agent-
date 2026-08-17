const fs = require('fs');
const path = require('path');
const https = require('https');

// Load environment variables manually from mock-server/.env
const envPath = path.join(__dirname, '../mock-server/.env');
const envVars = {};
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  lines.forEach(line => {
    const parts = line.split('=');
    if (parts.length >= 2 && !line.startsWith('#')) {
      envVars[parts[0].trim()] = parts.slice(1).join('=').trim();
    }
  });
}

const VAPI_API_KEY = envVars.VAPI_API_KEY;
const WEBHOOK_URL = envVars.WEBHOOK_URL || 'https://your-ngrok-subdomain.ngrok-free.app/webhook';

if (!VAPI_API_KEY || VAPI_API_KEY === 'your_vapi_private_api_key_here') {
  console.error('\n❌ ERROR: VAPI_API_KEY is missing!');
  process.exit(1);
}

// Read system prompt & tool definitions
const systemPrompt = fs.readFileSync(path.join(__dirname, 'system_prompt.txt'), 'utf8');
const toolDefinitions = JSON.parse(fs.readFileSync(path.join(__dirname, 'tool_definitions.json'), 'utf8'));

// Format tools for Vapi REST API
const formattedTools = toolDefinitions.map(tool => ({
  async: false,
  type: "function",
  function: {
    name: tool.function.name,
    description: tool.function.description,
    parameters: tool.function.parameters
  },
  server: {
    url: WEBHOOK_URL
  }
}));

const assistantPayload = {
  name: "Maya - Kapture Collections Agent",
  transcriber: {
    provider: "deepgram",
    model: "nova-2",
    language: "en"
  },
  model: {
    provider: "openai",
    model: "gpt-4o",
    temperature: 0.1,
    systemPrompt: systemPrompt,
    tools: formattedTools
  },
  voice: {
    provider: "11labs",
    voiceId: "21m00Tcm4TlvDq8ikWAM"
  },
  firstMessage: "Hello, this is Maya calling from Kapture Finance. Am I speaking with Mr. Rahul Sharma?",
  serverUrl: WEBHOOK_URL
};

function setupVapiAssistant() {
  console.log('\n======================================================');
  console.log('🚀 PROVISIONING VAPI ASSISTANT VIA API');
  console.log('======================================================\n');
  console.log(`Target Webhook URL: ${WEBHOOK_URL}`);

  const postData = JSON.stringify(assistantPayload);

  const req = https.request({
    hostname: 'api.vapi.ai',
    path: '/assistant',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${VAPI_API_KEY}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  }, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      console.log(`HTTP Status: ${res.statusCode}`);
      try {
        const responseData = JSON.parse(body);
        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log('\n✅ ASSISTANT PROVISIONED SUCCESSFULLY!');
          console.log(`📌 Assistant ID:   ${responseData.id}`);
          console.log(`📌 Assistant Name: ${responseData.name}`);
          console.log(`📌 Org ID:         ${responseData.orgId || 'N/A'}`);
          console.log('\n------------------------------------------------------');
          console.log('🎉 LIVE TEST LINK FOR DASHBOARD:');
          console.log(`https://dashboard.vapi.ai/assistants/${responseData.id}`);
          console.log('------------------------------------------------------\n');

          // Append Assistant ID to .env
          let envContent = fs.readFileSync(envPath, 'utf8');
          if (!envContent.includes('VAPI_ASSISTANT_ID=')) {
            envContent += `\nVAPI_ASSISTANT_ID=${responseData.id}\n`;
            fs.writeFileSync(envPath, envContent);
          }
        } else {
          console.error('❌ Vapi API Error Response:', JSON.stringify(responseData, null, 2));
        }
      } catch (e) {
        console.error('Raw response:', body);
      }
    });
  });

  req.on('error', (e) => {
    console.error(`❌ Network error: ${e.message}`);
  });

  req.write(postData);
  req.end();
}

setupVapiAssistant();
