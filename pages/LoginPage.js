const { expect } = require('@playwright/test');

class LoginPage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.email = page.getByLabel('E-Mail Address');
    this.password = page.getByLabel('Password');
    this.loginButton = page.locator('input[value="Login"], button:has-text("Login")').first();
    this.forgotten = page.getByRole('link', { name: /Forgotten Password/i }).first();
    this.warning = page.locator('.alert.alert-danger, [role="alert"]').filter({ hasText: /warning|incorrect|not found|invalid/i }).first();
    this.success = page.locator('.alert.alert-success').first();
    this.emailField = page.getByLabel('E-Mail Address');
  }

  async open() {
    await this.page.goto('/index.php?route=account/login');
  }

  async login(email, password) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async requestPasswordReset(email) {
    await this.forgotten.click();
    await this.emailField.fill(email);
    await this.page.getByRole('button', { name: /Continue/i }).click();
  }
}

module.exports = { LoginPage };
