const fs = require('fs');
const { spawn } = require('child_process');

console.log('🧹 Cleaning Next.js build cache (.next) to prevent OneDrive sync locks...');
try {
  if (fs.existsSync('.next')) {
    fs.rmSync('.next', { recursive: true, force: true });
    console.log('✅ Cleaned successfully.');
  }
} catch (err) {
  console.warn('⚠️ Could not remove .next directory (it may be locked by OneDrive or another process):', err.message);
}

console.log('🚀 Starting Next.js development server...');
const child = spawn('npx', ['next', 'dev'], { stdio: 'inherit', shell: true });
child.on('close', (code) => {
  process.exit(code);
});
