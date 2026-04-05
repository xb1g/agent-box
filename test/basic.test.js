// Basic tests for Agent Box components

import { test } from 'node:test';
import assert from 'node:assert';

// Test 1: STT module loads
test('stt module exports transcribe function', async () => {
  const { transcribe } = await import('../src/stt.js');
  assert.strictEqual(typeof transcribe, 'function');
});

// Test 2: Agent module loads
test('agent module exports executeCommand function', async () => {
  const { executeCommand } = await import('../src/agent.js');
  assert.strictEqual(typeof executeCommand, 'function');
});

// Test 3: TTS module loads
test('tts module exports speak function', async () => {
  const { speak } = await import('../src/tts.js');
  assert.strictEqual(typeof speak, 'function');
});

// Test 4: Wakeword module loads
test('wakeword module exports WakewordDetector class', async () => {
  const { WakewordDetector } = await import('../src/wakeword.js');
  assert.strictEqual(typeof WakewordDetector, 'function');
});
