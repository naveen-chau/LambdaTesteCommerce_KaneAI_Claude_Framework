class AccountPage {
  /**
     * @param {import('@playwright/test').Page} page
     */
  constructor(page) {
    this.page = page;
    this.logout = page.getByRole('link', { name: /Logout/i }).last();
    this.accountHeading = page.getByRole('heading', { name: /My Account/i }).first();
    this.accountcreatedProceed = page.getByRole('link', {name:'Continue'}).first();
  }

  async logoutUser() {
    await this.logout.click();
  }
  async proceedtoAccount()
  {
    await this.accountcreatedProceed.click()
  }
}

module.exports = { AccountPage };
