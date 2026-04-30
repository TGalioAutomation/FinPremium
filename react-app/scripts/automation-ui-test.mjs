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
const SMOKE_TIMEOUT_MS = Number(process.env.E2E_SMOKE_TIMEOUT_MS || 5000);
const VERBOSE_SERVER_LOG = process.env.E2E_VERBOSE === 'true';

const ROUTES = [
  { path: '/login', name: 'login', protected: false, smoke: 'login' },
  { path: '/register', name: 'register', protected: false, smoke: 'register' },
  { path: '/', name: 'dashboard', protected: true, smoke: 'dashboard' },
  { path: '/expenses', name: 'expenses', protected: true, smoke: 'expenses' },
  { path: '/accounts', name: 'accounts', protected: true, smoke: 'accounts' },
  { path: '/reports', name: 'reports', protected: true, smoke: 'reports' },
  { path: '/settings', name: 'settings', protected: true, smoke: 'settings' },
  { path: '/upgrade', name: 'upgrade', protected: true, smoke: 'upgrade' },
  { path: '/billing', name: 'billing', protected: true, smoke: 'billing' },
  { path: '/profile', name: 'profile', protected: true, smoke: 'profile' },
  { path: '/transactions', name: 'transactions', protected: true, smoke: 'transactions' },
  { path: '/budget', name: 'budget', protected: true, smoke: 'budget' },
  { path: '/insights', name: 'insights', protected: true, smoke: 'insights' },
  { path: '/notifications', name: 'notifications', protected: true, smoke: 'notifications' },
  { path: '/recurring', name: 'recurring', protected: true, smoke: 'recurring' },
  { path: '/export', name: 'export', protected: true, smoke: 'export' },
  { path: '/categories', name: 'categories', protected: true, smoke: 'categories' },
  { path: '/detailed-report', name: 'detailed-report', protected: true, smoke: 'detailed-report' },
  { path: '/onboarding', name: 'onboarding', protected: true, smoke: 'onboarding' },
  { path: '/workspace', name: 'workspace', protected: true, smoke: 'workspace' },
  { path: '/family-events', name: 'family-events', protected: true, smoke: 'family-events' },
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
    detached: process.platform !== 'win32',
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

  if (process.platform === 'win32') {
    child.kill('SIGTERM');
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      child.kill('SIGTERM');
    }
  }
  await Promise.race([exited, delay(3000)]);

  if (child.exitCode === null) {
    if (process.platform === 'win32') {
      child.kill('SIGKILL');
    } else {
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        child.kill('SIGKILL');
      }
    }
  }
}

async function seedAuthenticatedSession(page) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('access_token', 'mock-access-token');
    localStorage.setItem('refresh_token', 'mock-refresh-token');
    localStorage.setItem('app_language', 'en');
    localStorage.setItem('active_workspace_id', 'mock-workspace-1');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'mock-u1',
        email: 'test@example.com',
        full_name: 'Alex Rivera',
        plan: 'premium',
        active_workspace_id: 'mock-workspace-1',
      }),
    );
  });
}

function normalizeErrorMessage(error) {
  return String(error?.message || error);
}

async function assertVisible(locator, label) {
  await locator.first().waitFor({ state: 'visible', timeout: SMOKE_TIMEOUT_MS });
  return label;
}

async function assertUrlIncludes(page, fragment, label) {
  await page.waitForURL((url) => url.pathname.includes(fragment), { timeout: SMOKE_TIMEOUT_MS });
  return label;
}

async function selectVisibleOption(page, value, label) {
  const select = page.locator(`select:has(option[value="${value}"])`).first();
  await select.waitFor({ state: 'visible', timeout: SMOKE_TIMEOUT_MS });
  await select.selectOption(value);
  return label;
}

async function clickButton(page, name, label = `Click ${name}`) {
  const button = page.getByRole('button', { name }).first();
  await button.waitFor({ state: 'visible', timeout: SMOKE_TIMEOUT_MS });
  await button.click();
  return label;
}

async function clickLink(page, name, label = `Click ${name}`) {
  const link = page.getByRole('link', { name }).first();
  await link.waitFor({ state: 'visible', timeout: SMOKE_TIMEOUT_MS });
  await link.click();
  return label;
}

async function smokeLogin(page) {
  await page.locator('#email').fill('test@example.com');
  await page.locator('#password').fill('password123');
  await clickButton(page, /sign in|log in/i, 'Submit login form');
  return assertUrlIncludes(page, '/', 'Login redirects to dashboard');
}

async function smokeRegister(page) {
  await page.locator('#full_name').fill('Automation User');
  await page.locator('#email').fill(`automation-${Date.now()}@example.com`);
  await page.locator('#password').fill('password123');
  await page.locator('#password_confirm').fill('password123');
  await clickButton(page, /create account|sign up|register/i, 'Submit registration form');
  return assertUrlIncludes(page, '/', 'Registration redirects to dashboard');
}

async function smokeModal(page, buttonName, label) {
  await clickButton(page, buttonName, label);
  await assertVisible(page.locator('[role="dialog"]'), `${label} opens modal`);
  return `${label} opens modal`;
}

async function smokeRoute(page, route) {
  switch (route.smoke) {
    case 'login':
      return smokeLogin(page);
    case 'register':
      return smokeRegister(page);
    case 'dashboard':
      return assertVisible(page.getByText(/total balance/i), 'Dashboard KPI renders');
    case 'expenses':
      return smokeModal(page, /add new expense|add expense/i, 'Open add expense');
    case 'accounts':
      return smokeModal(page, /add account/i, 'Open add account');
    case 'reports':
      await selectVisibleOption(page, 'last_3_months', 'Reports range selector updates');
      return assertVisible(page.getByText(/last 3 months/i), 'Reports range selector updates');
    case 'settings':
      return clickLink(page, /manage billing/i, 'Settings billing link is actionable');
    case 'upgrade':
      await clickLink(page, /manage billing/i, 'Open billing from upgrade');
      return assertUrlIncludes(page, '/billing', 'Upgrade navigates to billing');
    case 'billing':
      await page.getByLabel(/last 4 digits/i).fill('4243');
      return clickButton(page, /add payment method/i, 'Submit billing payment method');
    case 'profile':
      await page.getByLabel(/full name/i).fill('Alex Rivera');
      return clickButton(page, /save changes/i, 'Submit profile form');
    case 'transactions':
      return smokeModal(page, /add transaction/i, 'Open add transaction');
    case 'budget':
      return smokeModal(page, /add category/i, 'Open add budget');
    case 'insights':
      return clickButton(page, /generate insights/i, 'Request insight generation');
    case 'notifications':
      return clickButton(page, /mark all as read/i, 'Mark notifications read');
    case 'recurring':
      return smokeModal(page, /add subscription/i, 'Open add recurring');
    case 'export':
      return clickButton(page, /generate/i, 'Request export generation');
    case 'categories':
      return smokeModal(page, /add category/i, 'Open add category');
    case 'detailed-report':
      await selectVisibleOption(page, 'last_30_days', 'Detailed report range selector updates');
      return assertVisible(page.getByText(/last 30 days/i), 'Detailed report range selector updates');
    case 'onboarding':
      return clickButton(page, /continue|go to dashboard/i, 'Advance onboarding step');
    case 'workspace':
      return clickButton(page, /^create$/i, 'Validate workspace create CTA');
    case 'family-events':
      return clickButton(page, /add event/i, 'Validate family event form CTA');
    default:
      return assertVisible(page.locator('main'), 'Route main content renders');
  }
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

  for (const failure of entry.smokeFailures) {
    issues.push(`smoke: ${failure.name} -> ${failure.error}`);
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
            smokeChecks: [],
            smokeFailures: [],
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

            if (route.smoke) {
              try {
                const label = await smokeRoute(page, route);
                entry.smokeChecks.push({ name: label, status: 'passed' });
              } catch (error) {
                entry.smokeFailures.push({
                  name: route.smoke,
                  error: normalizeErrorMessage(error),
                });
              }
            }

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
