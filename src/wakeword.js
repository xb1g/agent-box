// Wake word detection using OpenWakeWord (Python)
// Free, open source, no licensing restrictions

import { spawn } from 'child_process';
import { tmpdir } from 'os';
import { join } from 'path';
import { writeFileSync, unlinkSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PYTHON_PATH = process.env.PYTHON_PATH || 
  'C:\\Users\\bysf1\\AppData\\Local\\Programs\\Python\\Python312\\python.exe';

const FFMPEG_PATH = process.env.FFMPEG_PATH || 
  'C:\\Users\\bysf1\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1-full_build\\bin\\ffmpeg.exe';

export class WakewordDetector {
  constructor() {
    this.pythonProcess = null;
    this.isRunning = false;
  }

  async start(onWakeWordDetected) {
    console.log('🎤 Initializing OpenWakeWord detector...');
    console.log(`   Python: ${PYTHON_PATH}`);
    
    // Check if Python exists
    if (!existsSync(PYTHON_PATH)) {
      throw new Error(`Python not found at ${PYTHON_PATH}. Set PYTHON_PATH env var.`);
    }
    
    // Check if Python script exists
    const scriptPath = join(__dirname, 'wakeword_detect.py');
    if (!existsSync(scriptPath)) {
      throw new Error(`Wake word script not found at ${scriptPath}`);
    }
    
    this.isRunning = true;
    this.runDetectionLoop(onWakeWordDetected, scriptPath);
  }

  runDetectionLoop(onWakeWordDetected, scriptPath) {
    const self = this;
    
    function startSingleDetection() {
      if (!self.isRunning) return;
      
      const tempFile = join(tmpdir(), `agent-box-${Date.now()}.wav`);
      
      console.log('🎧 Listening for wake word... (say "computer")');
      
      // Spawn Python process
      self.pythonProcess = spawn(PYTHON_PATH, [scriptPath], {
        stdio: ['ignore', 'pipe', 'pipe']
      });
      
      let audioData = Buffer.alloc(0);
      let wakeWordDetected = false;
      
      self.pythonProcess.stderr.on('data', (data) => {
        const stderr = data.toString();
        console.error(stderr.trim());
        
        if (stderr.includes('WAKEWORD_DETECTED')) {
          wakeWordDetected = true;
        }
      });
      
      self.pythonProcess.stdout.on('data', (chunk) => {
        if (wakeWordDetected) {
          audioData = Buffer.concat([audioData, chunk]);
        }
      });
      
      self.pythonProcess.on('close', (code) => {
        if (wakeWordDetected && audioData.length > 0) {
          // Save audio to temp file
          writeFileSync(tempFile, audioData);
          console.log('✨ Wake word detected! Processing...');
          
          // Pass to callback
          onWakeWordDetected(tempFile);
          
          // Clean up
          try { unlinkSync(tempFile); } catch {}
          
          // Start next detection cycle
          setTimeout(startSingleDetection, 500);
        } else if (code !== 0 && self.isRunning) {
          console.error(`Python process exited with code ${code}`);
          if (code === 1) {
            console.error('Check that openwakeword is installed: pip install openwakeword sounddevice');
          }
          // Retry after delay
          setTimeout(startSingleDetection, 2000);
        } else if (self.isRunning) {
          // Normal exit, restart
          setTimeout(startSingleDetection, 500);
        }
      });
      
      self.pythonProcess.on('error', (err) => {
        console.error('Failed to start Python process:', err.message);
        if (err.code === 'ENOENT') {
          console.error(`Python not found at: ${PYTHON_PATH}`);
          console.error('Set PYTHON_PATH environment variable to your Python executable.');
        }
      });
    }
    
    startSingleDetection();
  }

  stop() {
    this.isRunning = false;
    if (this.pythonProcess) {
      this.pythonProcess.kill('SIGTERM');
      this.pythonProcess = null;
    }
  }
}
