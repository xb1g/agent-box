// Agent Box - Voice-first AI agent interface
// "The laptop is just our organ for that AI"

import { WakewordDetector } from './wakeword.js';
import { transcribe } from './stt.js';
import { executeCommand } from './agent.js';
import { speak } from './tts.js';
import dotenv from 'dotenv';

dotenv.config();

const CONFIG = {
  wakeWord: process.env.WAKE_WORD || 'computer',
  silenceThreshold: 2000, // ms of silence before stopping recording
};

console.log(`🤖 Agent Box starting...`);
console.log(`   Wake word: "${CONFIG.wakeWord}"`);
console.log(`   Press Ctrl+C to stop\n`);

// Main conversation loop
async function runLoop() {
  const detector = new WakewordDetector();
  
  await detector.start(async (audioBuffer) => {
    try {
      // Step 1: Transcribe
      console.log('🎤 Transcribing...');
      const transcript = await transcribe(audioBuffer);
      console.log(`📝 You said: "${transcript}"`);
      
      if (!transcript || transcript.trim().length === 0) {
        await speak("I didn't hear anything. Try again?");
        return;
      }
      
      // Check for exit commands
      const lowerTranscript = transcript.toLowerCase();
      if (lowerTranscript.includes('stop') || 
          lowerTranscript.includes('quit') || 
          lowerTranscript.includes('exit')) {
        await speak("Shutting down. Goodbye!");
        detector.stop();
        process.exit(0);
      }
      
      // Step 2: Execute via OpenClaw
      console.log('🤖 Executing...');
      await speak("Got it. Let me do that.");
      
      const result = await executeCommand(transcript);
      console.log(`✅ Result: ${result}`);
      
      // Step 3: Report back
      await speak(result);
      
    } catch (error) {
      console.error('❌ Error:', error.message);
      await speak(`Sorry, I ran into an error: ${error.message}`);
    }
  });
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n👋 Shutting down...');
  await speak("Shutting down. Goodbye!");
  process.exit(0);
});

// Start the loop
runLoop().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
