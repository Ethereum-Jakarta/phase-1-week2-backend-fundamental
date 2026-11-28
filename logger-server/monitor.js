// create import module
const os = require('os');
const { uptime } = require('process');
let isMonitoring = false;

// create formatting utility
function formatBytes(bytes) {
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 Byte';
  const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)), 10);
  return `${(bytes / (1024 ** i)).toFixed(2)} ${sizes[i]}`;
}

function formatUptime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hrs}h ${mins}m ${secs}s`;
}

// build monitoring function
function startMonitoring(interval = 100000) {
  if (isMonitoring) return;
  
  isMonitoring = true;
  
  const timer = setInterval(() => {
    const stats = {
      uptime: formatUptime(os.uptime()),
      totalMem: formatBytes(os.totalmem()),
      freeMem: formatBytes(os.freemem()),
      loadAvg: os.loadavg().map(avg => avg.toFixed(2)),
      cpuCount: os.cpus().length,
      usedMem: formatBytes(os.totalmem() - os.freemem()),
    };
    
    console.log(`
      ================= System Monitoring ================
      Uptime       : ${stats.uptime}
      Memory usage:
      - Total     : ${stats.totalMem}
      - Used      : ${stats.usedMem}
      - Free      : ${stats.freeMem}
      Load Average: [1 min: ${stats.loadAvg[0]}, 5 min: ${stats.loadAvg[1]}, 15 min: ${stats.loadAvg[2]}]
      CPU Cores   : ${stats.cpuCount}
      =====================================================
      `);
    }, interval);
    return timer;
  }
  
  // implementation $ error handling
  try {
    const monitor = startMonitoring(10000);
    
    // handle graceful shutdown
    process.on('SIGINT', () => {
      clearInterval(monitor);
      console.log('Monitoring stopped. Exiting process.');
      process.exit();
    });
  } catch (error) {
    console.error('Error starting system monitoring:', error);
  }
  