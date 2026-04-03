const { chromium } = require('playwright');

(async () => {
  // Open browser
  const browser = await chromium.launch({ headless: false });

  // Create new session
  const context = await browser.newContext();
  const page = await context.newPage();

  // Go to LinkedIn login page
  await page.goto('https://www.linkedin.com/login');

  console.log("👉 Please login manually within 60 seconds...");

  // Wait for you to login
  await page.waitForTimeout(60000);

  // Save login session
  await context.storageState({ path: 'auth.json' });

  console.log("✅ Login saved successfully!");

  await browser.close();
})();