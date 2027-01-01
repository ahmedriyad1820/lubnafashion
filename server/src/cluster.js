import cluster from 'cluster';
import os from 'os';
import dotenv from 'dotenv';

dotenv.config();

// Use round-robin scheduling across worker processes
cluster.schedulingPolicy = cluster.SCHED_RR;

// Cap default workers to avoid exhausting MongoDB Atlas connection limits
const cpuCount = os.cpus().length;
const requestedWorkers = parseInt(process.env.WEB_CONCURRENCY || '', 10);
const WORKER_COUNT = Math.max(
  1,
  Number.isFinite(requestedWorkers) && requestedWorkers > 0
    ? requestedWorkers
    : Math.min(cpuCount, 4)
);

if (cluster.isPrimary) {
  console.log(`\x1b[35m⚖️  Lubna Load Balancer (Primary PID ${process.pid})\x1b[0m`);
  console.log(`\x1b[36m🔀 Forking ${WORKER_COUNT} worker(s) across ${cpuCount} CPU core(s) [Round-Robin]\x1b[0m`);

  let recentRestarts = 0;
  setInterval(() => {
    recentRestarts = 0;
  }, 60 * 1000).unref();

  for (let i = 0; i < WORKER_COUNT; i++) {
    cluster.fork();
  }

  cluster.on('online', (worker) => {
    console.log(`\x1b[32m✅ Worker #${worker.id} (PID ${worker.process.pid}) is online\x1b[0m`);
  });

  cluster.on('exit', (worker, code, signal) => {
    if (worker.exitedAfterDisconnect) {
      console.log(`\x1b[90m🛑 Worker #${worker.id} (PID ${worker.process.pid}) shut down cleanly\x1b[0m`);
      return;
    }

    recentRestarts += 1;
    console.error(
      `\x1b[31m⚠️  Worker #${worker.id} (PID ${worker.process.pid}) exited unexpectedly (code=${code}, signal=${signal})\x1b[0m`
    );

    if (recentRestarts <= 10) {
      console.log('\x1b[33m🔄 Spawning replacement worker...\x1b[0m');
      cluster.fork();
    } else {
      console.error('\x1b[31m❌ Too many worker crashes within 60s — pausing auto-restart.\x1b[0m');
    }
  });

  const gracefulShutdown = (signal) => {
    console.log(`\n\x1b[33m⚡ Primary received ${signal}. Gracefully stopping workers...\x1b[0m`);
    for (const id of Object.keys(cluster.workers)) {
      cluster.workers[id]?.disconnect();
    }
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
} else {
  // Each worker boots the Express server on the shared PORT
  await import('./server.js');
}
