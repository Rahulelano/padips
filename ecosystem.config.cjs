/**
 * PM2 process for PADIPS (website + API on one port).
 *   pm2 start ecosystem.config.cjs     # first time
 *   pm2 restart padips                 # after an update
 * Only touches the process named "padips" — other PM2 apps on the VPS are not affected.
 */
module.exports = {
  apps: [
    {
      name: 'padips',
      cwd: './server',
      script: 'src/index.js',
      // If the VPS default Node is older than 20 (used by other projects), point this at a Node 22 binary,
      // e.g. interpreter: '/root/.nvm/versions/node/v22.12.0/bin/node'
      instances: 1,
      exec_mode: 'fork',
      max_memory_restart: '500M',
      env: { NODE_ENV: 'production' }, // PORT=7493 and secrets come from server/.env
      time: true,
    },
  ],
};
