const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const ROOT_DIR = path.resolve(__dirname, '../..');
const LOG_FILE = process.env.DEPLOY_LOG_FILE || path.join(ROOT_DIR, 'deploy.log');
const LOCK_FILE = path.join(ROOT_DIR, '.deploy.lock');
const DEPLOY_BRANCH = process.env.DEPLOY_BRANCH || 'main';
const SERVICE_NAME = process.env.DEPLOY_SERVICE_NAME || 'nas-website';

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifySignature(req) {
  const secret = config.DEPLOY_SECRET;
  if (!secret) return false;

  // 1. Direct secret in header or query parameter
  const headerSecret = req.headers['x-deploy-secret'];
  const querySecret = typeof req.query.secret === 'string' ? req.query.secret : undefined;
  if (safeEqual(headerSecret, secret) || safeEqual(querySecret, secret)) {
    return true;
  }

  // 2. GitHub HMAC SHA-256 signature over exact raw request bytes
  const ghSignature = req.headers['x-hub-signature-256'];
  if (typeof ghSignature === 'string') {
    const payload = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
    const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return safeEqual(ghSignature, expected);
  }

  return false;
}

function runDeploy() {
  const parentPid = process.pid;
  const script = `
    set -e
    export PATH="/usr/local/bin:/usr/bin:/bin:${ROOT_DIR}/node_modules/.bin:$PATH"
    LOCK_FILE="${LOCK_FILE}"
    LOG_FILE="${LOG_FILE}"

    if [ -f "$LOCK_FILE" ]; then
      LOCK_PID=$(cat "$LOCK_FILE" 2>/dev/null || true)
      if [ -n "$LOCK_PID" ] && kill -0 "$LOCK_PID" 2>/dev/null; then
        echo "⏳ Deploy already running (PID $LOCK_PID), skipping duplicate trigger at $(date)" >> "$LOG_FILE"
        exit 0
      fi
    fi

    echo $$ > "$LOCK_FILE"
    trap 'rm -f "$LOCK_FILE"' EXIT

    {
      echo "========================================="
      echo "🚀 Auto-deploy started: $(date)"
      cd "${ROOT_DIR}"
      git fetch origin "${DEPLOY_BRANCH}"
      git reset --hard "origin/${DEPLOY_BRANCH}"
      npm install --include=dev
      npm run build
      echo "✅ Build completed successfully at $(date)"
      echo "🔄 Restarting ${SERVICE_NAME}..."
    } >> "$LOG_FILE" 2>&1

    sleep 1
    if sudo -n systemctl restart "${SERVICE_NAME}" >> "$LOG_FILE" 2>&1; then
      echo "✅ Service restarted via systemctl at $(date)" >> "$LOG_FILE"
    else
      echo "ℹ️ Sending SIGTERM to PID ${parentPid} for systemd auto-restart..." >> "$LOG_FILE"
      kill -TERM "${parentPid}" 2>/dev/null || true
    fi
  `;

  const child = spawn('bash', ['-c', script], {
    detached: true,
    stdio: 'ignore',
  });
  child.unref();
}

// GitHub webhook receiver
router.post('/github', (req, res) => {
  if (!verifySignature(req)) {
    console.warn('[webhook] 401 Unauthorized', {
      event: req.headers['x-github-event'] || null,
      contentType: req.headers['content-type'] || null,
      hasHubSig: Boolean(req.headers['x-hub-signature-256']),
      hasRawBody: Boolean(req.rawBody),
      hasCustomSecret: Boolean(process.env.DEPLOY_SECRET),
    });
    return res.status(401).json({ error: 'Neplatný bezpečnostní token (Unauthorized).' });
  }

  let payload = req.body || {};
  if (typeof payload.payload === 'string') {
    try {
      payload = JSON.parse(payload.payload);
    } catch (_) {}
  }

  const event = req.headers['x-github-event'];
  if (event === 'ping') {
    return res.json({
      success: true,
      message: 'Webhook pong! Připojení k auto-deploy funguje.',
      zen: payload?.zen,
    });
  }

  // If GitHub push event, check branch
  const expectedRef = `refs/heads/${DEPLOY_BRANCH}`;
  if (payload && payload.ref && payload.ref !== expectedRef) {
    return res.json({
      success: true,
      message: `Ignoruji push do větve ${payload.ref} (nasazuje se pouze ${DEPLOY_BRANCH}).`,
    });
  }

  runDeploy();

  res.json({
    success: true,
    message: 'Nasazení (Auto-deploy) bylo úspěšně zahájeno na pozadí.',
    timestamp: new Date().toISOString(),
  });
});

// View deploy logs
router.get('/logs', (req, res) => {
  const secret = config.DEPLOY_SECRET;
  const headerSecret = req.headers['x-deploy-secret'];
  const querySecret = typeof req.query.secret === 'string' ? req.query.secret : undefined;

  if (!safeEqual(headerSecret, secret) && !safeEqual(querySecret, secret)) {
    return res.status(401).json({ error: 'Neautorizováno.' });
  }

  if (!fs.existsSync(LOG_FILE)) {
    return res.type('text/plain').send('Zatím nebyl zaznamenán žádný běh auto-deploy.');
  }

  const content = fs.readFileSync(LOG_FILE, 'utf8');
  const lines = content.split('\n');
  const lastLines = lines.slice(-100).join('\n');
  res.type('text/plain').send(lastLines);
});

module.exports = router;
