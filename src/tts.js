// Text-to-speech using Windows SAPI5
// Built-in, free, no dependencies

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Speak text using Windows built-in TTS
 * @param {string} text - Text to speak
 * @returns {Promise<void>}
 */
export async function speak(text) {
  try {
    // Use PowerShell with System.Speech for better TTS
    const escapedText = escapePowerShell(text);
    
    const psCommand = `powershell -Command "Add-Type -AssemblyName System.Speech; $speak = New-Object System.Speech.Synthesis.SpeechSynthesizer; $speak.Speak('${escapedText}')"`;
    
    await execAsync(psCommand, {
      timeout: 10000, // 10s timeout for TTS
    });
    
    console.log(`🔊 Spoke: "${text}"`);
    
  } catch (error) {
    // Fallback to basic Windows speech
    try {
      const escapedText = escapeCmd(text);
      await execAsync(`powershell -Command "Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.Speak('${escapedText}')"`, {
        timeout: 10000,
      });
    } catch (fallbackError) {
      console.warn(`⚠️  TTS failed: ${error.message}`);
      console.log(`   (Would have spoken: "${text}")`);
    }
  }
}

/**
 * Escape special characters for PowerShell strings
 */
function escapePowerShell(str) {
  return str
    .replace(/'/g, "''")  // Escape single quotes
    .replace(/"/g, '`"')  // Escape double quotes
    .replace(/\$/g, '`$') // Escape $
    .replace(/`/g, '``'); // Escape backticks
}

/**
 * Escape special characters for CMD strings
 */
function escapeCmd(str) {
  return str
    .replace(/"/g, '\\"')
    .replace(/&/g, '^&')
    .replace(/</g, '^<')
    .replace(/>/g, '^>');
}
