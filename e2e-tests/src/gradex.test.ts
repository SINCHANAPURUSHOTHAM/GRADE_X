import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import firefox from 'selenium-webdriver/firefox';
import edge from 'selenium-webdriver/edge';

const BROWSER = process.env.BROWSER || 'chrome';
const BASE_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const createDriver = async (): Promise<WebDriver> => {
  const builder = new Builder();
  
  if (BROWSER === 'chrome') {
    const options = new chrome.Options();
    options.addArguments('--headless', '--disable-gpu', '--no-sandbox', '--window-size=1280,800');
    return builder.forBrowser('chrome').setChromeOptions(options).build();
  } else if (BROWSER === 'firefox') {
    const options = new firefox.Options();
    options.addArguments('-headless');
    return builder.forBrowser('firefox').setFirefoxOptions(options).build();
  } else if (BROWSER === 'edge') {
    const options = new edge.Options();
    options.addArguments('--headless', '--disable-gpu', '--no-sandbox');
    return builder.forBrowser('MicrosoftEdge').setEdgeOptions(options).build();
  }
  
  return builder.forBrowser('chrome').build();
};

describe('Gradex University Grading System E2E Flows', () => {
  let driver: WebDriver;

  beforeAll(async () => {
    driver = await createDriver();
    // Set wait timeout
    await driver.manage().setTimeouts({ implicit: 5000 });
  });

  afterAll(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  describe('User Authentication & Role-Based Navigation Flows', () => {
    test('Admin Login & Dashboard Verification', async () => {
      // 1. Open login page
      await driver.get(`${BASE_URL}/login`);
      
      // 2. Wait for email input
      const emailInput = await driver.wait(until.elementLocated(By.id('email')), 10000);
      const passwordInput = await driver.findElement(By.id('password'));
      const submitBtn = await driver.findElement(By.className('btn-submit'));

      // 3. Admin credentials
      await emailInput.sendKeys('admin@gradex.edu');
      await passwordInput.sendKeys('admin123');
      await submitBtn.click();

      // 4. Wait for redirect
      await driver.wait(until.urlContains('/dashboard'), 10000);

      // 5. Verify elements on dashboard
      const headerTitle = await driver.wait(
        until.elementLocated(By.className('navbar-title')),
        10000
      );
      const titleText = await headerTitle.getText();
      expect(titleText).toContain('Admin Dashboard');

      const userRoleBadge = await driver.findElement(By.className('user-role'));
      expect(await userRoleBadge.getText()).toBe('Admin');
    });

    test('Faculty Operations (Attendance & Marks Entry & Publishing)', async () => {
      // Logout admin
      const logoutBtn = await driver.findElement(By.className('btn-logout'));
      await logoutBtn.click();
      
      await driver.wait(until.urlContains('/login'), 10000);

      // Login faculty
      const emailInput = await driver.findElement(By.id('email'));
      const passwordInput = await driver.findElement(By.id('password'));
      const submitBtn = await driver.findElement(By.className('btn-submit'));

      await emailInput.sendKeys('prof.smith@gradex.edu');
      await passwordInput.sendKeys('faculty123');
      await submitBtn.click();

      await driver.wait(until.urlContains('/dashboard'), 10000);

      // Verify header designation details
      const userRoleBadge = await driver.wait(
        until.elementLocated(By.className('user-role')),
        10000
      );
      expect(await userRoleBadge.getText()).toBe('Faculty');

      // Click "Enter Marks" button for CS101 Course
      const enterMarksBtn = await driver.wait(
        until.elementLocated(By.xpath("//h3[contains(text(), 'Data Structures')]/..//button[contains(., 'Enter Marks')]")),
        10000
      );
      await enterMarksBtn.click();

      await driver.wait(until.urlContains('/marks'), 10000);
      
      // Ensure marks ledger loaded
      const pageHeader = await driver.findElement(By.className('navbar-title'));
      expect(await pageHeader.getText()).toContain('Marks Ledger');

      // Go back to dashboard
      const backBtn = await driver.findElement(By.className('btn-back'));
      await backBtn.click();
    });

    test('Student Transcript Access & Downloader', async () => {
      await driver.wait(until.urlContains('/dashboard'), 10000);
      
      // Logout faculty
      const logoutBtn = await driver.findElement(By.className('btn-logout'));
      await logoutBtn.click();
      
      await driver.wait(until.urlContains('/login'), 10000);

      // Login student
      const emailInput = await driver.findElement(By.id('email'));
      const passwordInput = await driver.findElement(By.id('password'));
      const submitBtn = await driver.findElement(By.className('btn-submit'));

      await emailInput.sendKeys('david.lee@gradex.edu');
      await passwordInput.sendKeys('student123');
      await submitBtn.click();

      await driver.wait(until.urlContains('/dashboard'), 10000);

      // Check student CGPA metric card
      const cgpaTitle = await driver.wait(
        until.elementLocated(By.xpath("//p[contains(text(), 'Cumulative CGPA')]/../h3")),
        10000
      );
      expect(await cgpaTitle.getText()).not.toBe('');

      // Check for Transcript download button
      const downloadBtn = await driver.findElement(By.className('download-btn'));
      expect(await downloadBtn.isEnabled()).toBe(true);
    });
  });
});
