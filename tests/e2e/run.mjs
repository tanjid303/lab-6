import { spawn } from 'node:child_process'
import { rmSync } from 'node:fs'
import { Builder, By, until } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'

const base = process.env.BASE_URL || 'http://127.0.0.1:3000'
let server

function nextMonday() {
  const date = new Date()
  const day = date.getDay()
  const delta = day === 1 ? 7 : (8 - day) % 7
  date.setDate(date.getDate() + delta)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const dayOfMonth = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${dayOfMonth}`
}

async function waitForHealth() {
  const deadline = Date.now() + 30000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/api/health`)
      if (response.ok) return
    } catch {
      // server still booting
    }
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
  throw new Error('ClinicFlow did not become healthy')
}

function chromeDriver() {
  const options = new chrome.Options()
  options.addArguments('--headless=new', '--window-size=1280,900', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage')
  const binary = process.env.CHROME_BIN
  if (binary) options.setChromeBinaryPath(binary)
  return new Builder().forBrowser('chrome').setChromeOptions(options).build()
}

async function login(driver, email, password) {
  await driver.get(`${base}/login`)
  const emailInput = await driver.wait(until.elementLocated(By.css('[data-testid="login-email"]')), 10000)
  await driver.wait(until.elementIsVisible(emailInput), 10000)
  await emailInput.clear()
  await emailInput.sendKeys(email)
  await driver.findElement(By.css('[data-testid="login-password"]')).sendKeys(password)
  await driver.findElement(By.css('[data-testid="login-submit"]')).click()
  await driver.wait(until.elementLocated(By.css('[data-testid="dashboard-heading"]')), 10000)
}

async function chooseOption(driver, selector, text) {
  const select = await driver.findElement(By.css(selector))
  await driver.wait(async () => (await select.findElements(By.css('option'))).length > 1, 10000)
  const changed = await driver.executeScript(
    `const el = arguments[0];
     const option = [...el.options].find((item) => item.textContent.includes(arguments[1]));
     if (!option) return false;
     el.value = option.value;
     el.dispatchEvent(new Event('change', { bubbles: true }));
     return true;`,
    select,
    text,
  )
  if (!changed) throw new Error(`No option matching ${text}`)
}

async function testLogin() {
  const driver = await chromeDriver()
  try {
    await login(driver, 'patient@clinicflow.local', 'Patient#123')
    const heading = await driver.findElement(By.css('[data-testid="dashboard-heading"]')).getText()
    if (!heading.includes('Rahim Uddin')) throw new Error(`Unexpected heading: ${heading}`)
    console.log('PASS login')
  } finally {
    await driver.quit()
  }
}

async function testBook() {
  const driver = await chromeDriver()
  try {
    await login(driver, 'reception@clinicflow.local', 'Reception#123')
    await driver.get(`${base}/appointments/new`)
    await driver.wait(until.elementLocated(By.css('[data-testid="doctor-select"]')), 10000)
    await chooseOption(driver, '[data-testid="patient-select"]', 'Rahim')
    await chooseOption(driver, '[data-testid="doctor-select"]', 'Farhan')
    const date = await driver.findElement(By.css('[data-testid="date-input"]'))
    await driver.executeScript(
      `const el = arguments[0];
       el.value = arguments[1];
       el.dispatchEvent(new Event('input', { bubbles: true }));
       el.dispatchEvent(new Event('change', { bubbles: true }));`,
      date,
      nextMonday(),
    )
    const slot = await driver.wait(until.elementLocated(By.css('[data-testid="slot-select"]')), 10000)
    await driver.wait(async () => (await slot.findElements(By.css('option'))).length > 1, 10000)
    await driver.executeScript(
      `const el = arguments[0];
       const option = [...el.options].find((item) => item.value);
       el.value = option.value;
       el.dispatchEvent(new Event('change', { bubbles: true }));`,
      slot,
    )
    await driver.findElement(By.css('[data-testid="reason-input"]')).sendKeys('Chest discomfort')
    await driver.findElement(By.css('[data-testid="book-submit"]')).click()
    await driver.wait(until.elementLocated(By.css('[data-testid="booking-success"]')), 10000)
    await driver.findElement(By.css('[data-testid="generate-invoice"]')).click()
    const total = await driver.wait(until.elementLocated(By.css('[data-testid="invoice-total"]')), 10000)
    const text = await total.getText()
    if (text !== 'BDT 1200') throw new Error(`Expected senior total, got ${text}`)
    console.log('PASS book appointment')
  } finally {
    await driver.quit()
  }
}

async function testInvoice() {
  const driver = await chromeDriver()
  try {
    await login(driver, 'reception@clinicflow.local', 'Reception#123')
    await driver.get(`${base}/appointments`)
    const link = await driver.wait(until.elementLocated(By.css('[data-testid="view-invoice"]')), 10000)
    await link.click()
    const discount = await driver.wait(until.elementLocated(By.css('[data-testid="invoice-discount"]')), 10000)
    const code = await discount.getText()
    const total = await driver.findElement(By.css('[data-testid="invoice-total"]')).getText()
    if (code !== 'senior') throw new Error(`Expected senior discount, got ${code}`)
    if (!total.startsWith('BDT ')) throw new Error(`Missing total: ${total}`)
    console.log('PASS view invoice')
  } finally {
    await driver.quit()
  }
}

if (!process.env.BASE_URL) {
  rmSync('data/e2e.sqlite', { force: true })
  rmSync('data/e2e.sqlite-shm', { force: true })
  rmSync('data/e2e.sqlite-wal', { force: true })
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    stdio: 'inherit',
    env: { ...process.env, HOST: '127.0.0.1', PORT: '3000', NITRO_HOST: '127.0.0.1', NITRO_PORT: '3000', DATABASE_PATH: 'data/e2e.sqlite' },
  })
}

try {
  await waitForHealth()
  await testLogin()
  await testBook()
  await testInvoice()
} finally {
  if (server) server.kill()
}
