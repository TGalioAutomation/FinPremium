import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173';
const HOST = process.env.E2E_HOST || '127.0.0.1';
const PORT = process.env.E2E_PORT || '5173';
const START_SERVER = process.env.E2E_START_SERVER !== 'false';
const SERVER_TIMEOUT_MS = Number(process.env.E2E_SERVER_TIMEOUT_MS || 60000);
const WAIT_AFTER_NAV_MS = Number(process.env.E2E_WAIT_AFTER_NAV_MS || 1200);
const VERBOSE_SERVER_LOG = process.env.E2E_VERBOSE === 'true';

const ROUTES = [
  { path: '/login', name: 'login', protected: false },
  { path: '/register', name: 'register', protected: false },
  { path: '/', name: 'dashboard', protected: true },
  { path: '/expenses', name: 'expenses', protected: true },
  { path: '/accounts', name: 'accounts', protected: true },
  { path: '/reports', name: 'reports', protected: true },
  { path: '/settings', name: 'settings', protected: true },
  { path: '/transactions', name: 'transactions', protected: true },
  { path: '/budget', name: 'budget', protected: true },
  { path: '/insights', name: 'insights', protected: true },
  { path: '/notifications', name: 'notifications', protected: true },
  { path: '/recurring', name: 'recurring', protected: true },
  { path: '/export', name: 'export', protected: true },
  { path: '/categories', name: 'categories', protected: true },
  { path: '/detailed-report', name: 'detailed-report', protected: true },
  { path: '/upgrade', name: 'upgrade', protected: true },
  { path: '/profile', name: 'profile', protected: true },
  { path: '/onboarding', name: 'onboarding', protected: true },
  { path: '/workspace', name: 'workspace', protected: true },
];

const DEVICES = [
  {
    label: 'desktop',
    contextOptions: {
      viewport: { width: 1440, height: 960 },
      isMobile: false,
    },
  },
  {
    label: 'mobile',
    contextOptions: {
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    },
  },
];

function runIdFromDate(date = new Date()) {
  return date.toISOString().replaceAll(':', '-').replaceAll('.', '-');
}

async function isServerUp(url) {
  try {
    const response = await fetch(url, { redirect: 'manual' });
    return response.status >= 200 && response.status < 500;
  } catch {
    return false;
  }
}

async function waitForServer(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isServerUp(url)) {
      return;
    }
    await delay(500);
  }
  throw new Error(`Server was not reachable at ${url} within ${timeoutMs}ms`);
}

function spawnDevServer() {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const child = spawn(npmCmd, ['run', 'dev', '--', '--host', HOST, '--port', PORT], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      VITE_USE_MOCK_API: process.env.VITE_USE_MOCK_API || 'true',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (VERBOSE_SERVER_LOG) {
    child.stdout.on('data', (chunk) => process.stdout.write(`[dev] ${chunk}`));
    child.stderr.on('data', (chunk) => process.stderr.write(`[dev] ${chunk}`));
  }

  return child;
}

async function stopServer(child) {
  if (!child || child.exitCode !== null) {
    return;
  }

  const exited = new Promise((resolve) => {
    child.once('exit', resolve);
  });

  child.kill('SIGTERM');
  await Promise.race([exited, delay(3000)]);

  if (child.exitCode === null) {
    child.kill('SIGKILL');
  }
}

async function seedAuthenticatedSession(page) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('access_token', 'mock-access-token');
    localStorage.setItem('refresh_token', 'mock-refresh-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'mock-u1',
        email: 'test@example.com',
        full_name: 'Alex Rivera',
        plan: 'free',
      }),
    );
  });
}

function buildIssueList(entry) {
  const issues = [];

  if (entry.redirectedToLogin) {
    issues.push(`Unexpected redirect to /login (final URL: ${entry.finalUrl})`);
  }

  for (const message of entry.pageErrors) {
    issues.push(`pageerror: ${message}`);
  }

  for (const message of entry.consoleErrors) {
    issues.push(`console.error: ${message}`);
  }

  for (const failure of entry.requestFailures) {
    issues.push(`requestfailed: ${failure.method} ${failure.url} -> ${failure.failure}`);
  }

  if (entry.horizontalOverflowPx > 0) {
    issues.push(`horizontal overflow detected: ${entry.horizontalOverflowPx}px`);
  }

  return issues;
}

async function runAudit(runDir) {
  const browser = await chromium.launch({ headless: true });
  const entries = [];

  try {
    for (const device of DEVICES) {
      const context = await browser.newContext(device.contextOptions);

      try {
        for (const route of ROUTES) {
          const page = await context.newPage();
          const entry = {
            route: route.path,
            routeName: route.name,
            protected: route.protected,
            device: device.label,
            status: 'passed',
            finalUrl: '',
            redirectedToLogin: false,
            pageErrors: [],
            consoleErrors: [],
            requestFailures: [],
            horizontalOverflowPx: 0,
            screenshotPath: '',
            issues: [],
          };

          page.on('pageerror', (error) => {
            entry.pageErrors.push(String(error?.message || error));
          });

          page.on('console', (msg) => {
            if (msg.type() === 'error') {
              entry.consoleErrors.push(msg.text());
            }
          });

          page.on('requestfailed', (request) => {
            entry.requestFailures.push({
              url: request.url(),
              method: request.method(),
              failure: request.failure()?.errorText || 'unknown',
            });
          });

          try {
            if (route.protected) {
              await seedAuthenticatedSession(page);
            }

            await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'domcontentloaded' });
            await page.waitForTimeout(WAIT_AFTER_NAV_MS);

            entry.finalUrl = page.url();
            entry.redirectedToLogin = route.protected && page.url().includes('/login');

            entry.horizontalOverflowPx = await page.evaluate(() => {
              const root = document.documentElement;
              const body = document.body;
              const maxWidth = Math.max(root.scrollWidth, body ? body.scrollWidth : 0);
              return Math.max(0, maxWidth - root.clientWidth);
            });

            const screenshotName = `${route.name}-${device.label}.png`;
            const screenshotPath = path.join(runDir, 'screenshots', screenshotName);
            await page.screenshot({ path: screenshotPath, fullPage: true });
            entry.screenshotPath = screenshotPath;

            entry.issues = buildIssueList(entry);
            entry.status = entry.issues.length > 0 ? 'failed' : 'passed';
          } catch (error) {
            entry.status = 'failed';
            entry.issues.push(`automation_error: ${String(error?.message || error)}`);
          } finally {
            entries.push(entry);
            await page.close();
          }
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  return entries;
}

function summarize(entries) {
  const failedEntries = entries.filter((entry) => entry.status === 'failed');
  return {
    total: entries.length,
    passed: entries.length - failedEntries.length,
    failed: failedEntries.length,
    failedEntries,
  };
}

function formatMarkdownReport(report) {
  const lines = [];
  lines.push('# UI Automation Test Report');
  lines.push('');
  lines.push(`- Generated at: ${report.generatedAt}`);
  lines.push(`- Base URL: ${report.baseUrl}`);
  lines.push(`- Run directory: ${report.runDirectory}`);
  lines.push('');
  lines.push('## Summary');
  lines.push(`- Total checks: ${report.summary.total}`);
  lines.push(`- Passed: ${report.summary.passed}`);
  lines.push(`- Failed: ${report.summary.failed}`);
  lines.push('');
  lines.push('## Failed Checks');

  if (report.summary.failed === 0) {
    lines.push('- No failures detected.');
    return `${lines.join('\n')}\n`;
  }

  for (const [index, entry] of report.summary.failedEntries.entries()) {
    lines.push('');
    lines.push(`### ${index + 1}. [${entry.device}] ${entry.route}`);
    lines.push(`- Final URL: ${entry.finalUrl || '(no navigation result)'}`);
    lines.push(`- Screenshot: ${entry.screenshotPath || '(not captured)'}`);
    for (const issue of entry.issues) {
      lines.push(`- Issue: ${issue}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

function printSummary(report, jsonPath, markdownPath) {
  console.log(`UI automation checks: ${report.summary.total}`);
  console.log(`Passed: ${report.summary.passed}`);
  console.log(`Failed: ${report.summary.failed}`);
  console.log(`JSON report: ${jsonPath}`);
  console.log(`Markdown report: ${markdownPath}`);

  if (report.summary.failed > 0) {
    console.log('');
    console.log('Failure points:');
    for (const entry of report.summary.failedEntries) {
      console.log(`- [${entry.device}] ${entry.route}`);
      for (const issue of entry.issues) {
        console.log(`  * ${issue}`);
      }
    }
  }
}

async function main() {
  const runId = runIdFromDate();
  const runDirectory = path.join(process.cwd(), 'test-results', 'automation-ui', runId);
  await fs.mkdir(path.join(runDirectory, 'screenshots'), { recursive: true });

  let serverProcess = null;
  let serverStartedByScript = false;

  try {
    const serverAlreadyUp = await isServerUp(BASE_URL);

    if (!serverAlreadyUp && START_SERVER) {
      serverProcess = spawnDevServer();
      serverStartedByScript = true;
      await waitForServer(BASE_URL, SERVER_TIMEOUT_MS);
    } else if (!serverAlreadyUp) {
      throw new Error(
        `Server is not running at ${BASE_URL}. Start it first or run with E2E_START_SERVER=true.`,
      );
    }

    const entries = await runAudit(runDirectory);
    const summary = summarize(entries);
    const report = {
      generatedAt: new Date().toISOString(),
      baseUrl: BASE_URL,
      runDirectory,
      summary,
      entries,
    };

    const reportJsonPath = path.join(runDirectory, 'report.json');
    const reportMarkdownPath = path.join(runDirectory, 'report.md');
    const failedJsonPath = path.join(runDirectory, 'failed-issues.json');
    const markdown = formatMarkdownReport(report);

    await fs.writeFile(reportJsonPath, JSON.stringify(report, null, 2));
    await fs.writeFile(reportMarkdownPath, markdown);
    await fs.writeFile(failedJsonPath, JSON.stringify(summary.failedEntries, null, 2));

    printSummary(report, reportJsonPath, reportMarkdownPath);

    if (summary.failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (serverStartedByScript) {
      await stopServer(serverProcess);
    }
  }
}

main().catch((error) => {
  console.error('UI automation test runner failed.');
  console.error(String(error?.stack || error));
  process.exit(1);
});
