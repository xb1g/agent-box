// Speech-to-text using Groq Whisper
// Fast, cheap, accurate

import Groq from 'groq-sdk';
import { createReadStream } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GROQ_API_KEY) {
  console.warn('⚠️  GROQ_API_KEY not set. Speech-to-text will fail.');
  console.warn('   Set it in .env or export GROQ_API_KEY=...');
}

const groq = new Groq({ apiKey: GROQ_API_KEY || '' });

/**
 * Transcribe audio file using Groq Whisper
 * @param {string} audioFilePath - Path to WAV file
 * @returns {Promise<string>} - Transcribed text
 */
export async function transcribe(audioFilePath) {
  try {
    const transcription = await groq.audio.transcriptions.create({
      file: createReadStream(audioFilePath),
      model: 'whisper-large-v3-turbo',
      response_format: 'text',
      language: 'en', // Optional: force English
    });
    
    return transcription.trim();
  } catch (error) {
    if (error.message.includes('API key')) {
      throw new Error('Groq API key invalid or missing. Check GROQ_API_KEY in .env');
    }
    if (error.message.includes('rate limit')) {
      throw new Error('Groq rate limit hit. Wait a moment and try again.');
    }
    throw new Error(`Groq Whisper failed: ${error.message}`);
  }
}
