#!/usr/bin/env python3
"""
OpenWakeWord detector - listens for wake word and outputs audio on detection
Usage: python wakeword_detect.py
Outputs "WAKEWORD_DETECTED" when wake word is heard, then saves audio to stdout as WAV
"""

import sys
import time
import wave
import io
import os
import numpy as np
import sounddevice as sd
from openwakeword.model import Model

# Configuration
WAKE_WORD = "hey_jarvis"  # Built-in model: alexa, hey_jarvis, hey_mycroft, hey_rhasspy, timer, weather
SAMPLE_RATE = 16000
CHUNK_SIZE = 1280  # 80ms at 16kHz
SILENCE_THRESHOLD = 0.01  # RMS threshold for silence
SILENCE_DURATION = 2.0  # Seconds of silence to stop recording

# Get ffmpeg path from env or use default Windows path
FFMPEG_PATH = os.environ.get('FFMPEG_PATH', 
    r'C:\Users\bysf1\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1-full_build\bin\ffmpeg.exe')

def main():
    print(f"🎤 Initializing OpenWakeWord for '{WAKE_WORD}'...", file=sys.stderr)
    sys.stderr.flush()
    
    try:
        # Load wake word model
        owwModel = Model(wakeword_models=[WAKE_WORD])
        print(f"✅ Wake word model loaded", file=sys.stderr)
        sys.stderr.flush()
    except Exception as e:
        print(f"❌ Failed to load wake word model: {e}", file=sys.stderr)
        sys.stderr.flush()
        sys.exit(1)
    
    # Audio buffer for recording after wake word
    audio_buffer = []
    is_recording = False
    silence_start = None
    recording_started = False
    
    def audio_callback(indata, frames, time_info, status):
        nonlocal is_recording, silence_start, recording_started, audio_buffer
        
        if status:
            print(f"Stream status: {status}", file=sys.stderr)
        
        # Get audio as float32 normalized
        audio_float = indata[:, 0].astype(np.float32)
        
        # Always feed to wake word detector
        scores = owwModel.predict(audio_float)
        
        # Check for wake word (only if not already recording)
        if not is_recording:
            max_score = max(scores.values())
            if max_score > 0.5:  # Confidence threshold
                print("✨ WAKEWORD_DETECTED", file=sys.stderr)
                sys.stderr.flush()
                is_recording = True
                recording_started = True
                silence_start = None
                audio_buffer = [audio_float.copy()]
        else:
            # Recording - check for silence
            audio_buffer.append(audio_float.copy())
            
            # Calculate RMS for silence detection
            rms = np.sqrt(np.mean(audio_float ** 2))
            
            if rms < SILENCE_THRESHOLD:
                if silence_start is None:
                    silence_start = time.time()
                elif time.time() - silence_start > SILENCE_DURATION:
                    # Silence detected, stop recording
                    is_recording = False
            else:
                silence_start = None
    
    print(f"🎧 Listening for '{WAKE_WORD}'... (speak now)", file=sys.stderr)
    sys.stderr.flush()
    
    # Start audio stream
    with sd.InputStream(
        samplerate=SAMPLE_RATE,
        channels=1,
        blocksize=CHUNK_SIZE,
        callback=audio_callback
    ):
        # Keep running until recording is done
        while True:
            if recording_started and not is_recording:
                # Recording finished, output WAV
                break
            time.sleep(0.1)
    
    # Combine audio buffer
    if audio_buffer:
        full_audio = np.concatenate(audio_buffer)
        
        # Write WAV to stdout (binary)
        wav_buffer = io.BytesIO()
        with wave.open(wav_buffer, 'wb') as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)  # 16-bit
            wav_file.setframerate(SAMPLE_RATE)
            # Convert float32 to int16
            audio_int16 = (full_audio * 32767).astype(np.int16)
            wav_file.writeframes(audio_int16.tobytes())
        
        # Output WAV binary to stdout
        sys.stdout.buffer.write(wav_buffer.getvalue())
        sys.stdout.buffer.flush()
        print("\n📦 Audio captured", file=sys.stderr)
        sys.stderr.flush()
    else:
        print("❌ No audio recorded", file=sys.stderr)
        sys.stderr.flush()
        sys.exit(1)

if __name__ == "__main__":
    main()
