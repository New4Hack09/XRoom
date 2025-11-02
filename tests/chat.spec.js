const { test, expect } = require('@playwright/test');

test.describe('Chat', () => {
  let browser, context1, page1, context2, page2;

  test.beforeEach(async ({ playwright }) => {
    browser = await playwright.chromium.launch();
    context1 = await browser.newContext();
    page1 = await context1.newPage();
    context2 = await browser.newContext();
    page2 = await context2.newPage();
  });

  test.afterEach(async () => {
    if (browser) {
      await browser.close();
    }
  });

  test('should allow two users to exchange encrypted messages', async () => {
    test.setTimeout(60000); // Increase timeout to 60 seconds

    // User 1 starts a new chat
    await page1.goto('http://localhost:3000/');
    await page1.waitForSelector('#displayName');
    await page1.fill('#displayName', 'User1');
    await page1.click('#newChat');
    const chatKey = await page1.inputValue('#chatKey');
    await page1.click('button[type="submit"]');
    await page1.waitForURL('**/index.html*');

    // User 2 joins the chat
    await page2.goto('http://localhost:3000/');
    await page2.waitForSelector('#displayName');
    await page2.fill('#displayName', 'User2');
    await page2.fill('#chatKey', chatKey);
    await page2.click('button[type="submit"]');
    await page2.waitForURL('**/index.html*');

    // User 1 sends a message
    await page1.waitForSelector('#input');
    await page1.fill('#input', 'Hello, User2!');
    await page1.evaluate(() => document.querySelector('form').dispatchEvent(new Event('submit')));

    // User 2 receives the message
    await page2.waitForSelector('#messages li');
    const message = await page2.locator('#messages li').last().textContent();
    expect(message).toBe('User1: Hello, User2!');
  });
});
