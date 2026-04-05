// OpenClaw CLI wrapper
// Sends voice commands to the agent

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Execute a command via OpenClaw CLI
 * @param {string} command - The voice command to execute
 * @returns {Promise<string>} - Result from OpenClaw
 */
export async function executeCommand(command) {
  try {
    // Use openclaw agent command
    // --deliver sends the response, --json gets structured output
    const cliCommand = `openclaw agent --message "${escapeShell(command)}"`;
    
    console.log(`   Running: ${cliCommand}`);
    
    const { stdout, stderr } = await execAsync(cliCommand, {
      timeout: 60000, // 60s timeout
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });
    
    // Parse the result
    const result = parseOpenClawResult(stdout, stderr);
    return result;
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('OpenClaw CLI not found. Run: npm install -g openclaw');
    }
    if (error.code === 'ETIMEDOUT') {
      throw new Error('OpenClaw timed out. The agent is taking too long.');
    }
    if (error.message.includes('gateway') || error.message.includes('connection')) {
      throw new Error('Cannot connect to OpenClaw gateway. Run: openclaw gateway start');
    }
    throw new Error(`OpenClaw failed: ${error.message}`);
  }
}

/**
 * Parse OpenClaw CLI output
 */
function parseOpenClawResult(stdout, stderr) {
  // Try to extract the agent's response
  // OpenClaw outputs status messages and the actual response
  
  const lines = stdout.split('\n');
  
  // Look for the actual response (usually after status lines)
  for (const line of lines) {
    if (line.trim() && !line.includes('🦞') && !line.includes('OpenClaw')) {
      return line.trim();
    }
  }
  
  // Fallback: return full stdout
  return stdout.trim() || 'Command executed.';
}

/**
 * Escape shell special characters
 */
function escapeShell(str) {
  return str.replace(/"/g, '\\"').replace(/\$/g, '\\$').replace(/`/g, '\\`');
}
