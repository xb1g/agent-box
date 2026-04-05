# Agent Box

> "The laptop is just our organ for that AI"

Voice-first AI agent interface. Say "Computer", give a command, and it does things on your computer.

## Architecture

```
Wake Word → Speech-to-Text → OpenClaw Agent → Action → TTS Response
   ↓              ↓                ↓              ↓          ↓
OpenWakeWord   Groq Whisper     OpenClaw CLI    Browser    Windows SAPI5
(Python)       (API)                                      
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Your API keys are pre-configured

**Groq:** Your key is already in `.env`  
**OpenWakeWord:** Free, open source — no key needed!

### 3. Test the setup

```bash
powershell -ExecutionPolicy Bypass -File setup.ps1
```

### 4. Run

```bash
npm start
```

Say **"Hey Jarvis"** to wake it up, then give a command like:
- "Open Chrome"
- "Go to gmail.com"
- "Open the file explorer"

Say **"stop"** or **"quit"** to exit.

## Project Structure

```
agent-box/
├── src/
│   ├── index.js              # Main entry, orchestrates flow
│   ├── wakeword.js           # OpenWakeWord detector (Node wrapper)
│   ├── wakeword_detect.py    # OpenWakeWord Python script
│   ├── stt.js                # Groq Whisper speech-to-text
│   ├── agent.js              # OpenClaw CLI integration
│   └── tts.js                # Windows SAPI5 text-to-speech
├── test/
│   └── basic.test.js         # Module load tests
├── .env                      # Environment config (pre-configured)
├── .env.example              # Template for sharing
├── package.json
├── setup.ps1                 # Windows setup script
└── README.md
```

## Phase 1 Scope

- ✅ Wake word detection ("Hey Jarvis") via OpenWakeWord
- ✅ Groq Whisper STT
- ✅ OpenClaw CLI integration
- ✅ Browser control via OpenClaw
- ✅ Windows TTS output
- ✅ Error reporting via TTS

**Deferred to Phase 2:**
- Phone proximity detection
- TUI with animated face
- ElevenLabs voice upgrade

## Troubleshooting

**"Python not found"**
- Python 3.12 should be installed at `C:\Users\bysf1\AppData\Local\Programs\Python\Python312\`
- Or set `PYTHON_PATH` in `.env` to your Python executable

**"No module named 'openwakeword'"**
- Run: `python -m pip install openwakeword sounddevice`

**"Groq API key invalid"**
- Your key is pre-configured in `.env`
- Get a new one at https://console.groq.com/keys

**"OpenClaw CLI not found"**
- Install: `npm install -g openclaw`

**"Cannot connect to OpenClaw gateway"**
- Start gateway: `openclaw gateway start`

**Wake word not detecting**
- Speak clearly: "Hey Jarvis"
- Check microphone is working (Windows Settings → Privacy → Microphone)
- Try restarting the app

## Available Wake Words

OpenWakeWord includes these built-in models:
- "hey_jarvis" (default)
- "alexa"
- "hey_mycroft"
- "hey_rhasspy"
- "timer"
- "weather"

To change, edit `src/wakeword_detect.py` and modify the `WAKE_WORD` variable.

## License

ISC
