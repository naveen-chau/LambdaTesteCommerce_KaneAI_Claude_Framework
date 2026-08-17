class CheckoutPage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.continueButtons = page.getByRole('button', { name: /Continue/i });
    this.guestCheckoutOption = page.getByText(/Guest Checkout/i).first();
    this.validationMessages = page.locator('.text-danger, .alert-danger, .invalid-feedback');
  }

  async open() {
    await this.page.goto('/index.php?route=checkout/checkout');
  }

  field(name) {
    return this.page.locator(`input[name="${name}"], select[name="${name}"], textarea[name="${name}"]`).first();
  }

  async selectGuestCheckoutIfPresent() {
    if (await this.guestCheckoutOption.count()) await this.guestCheckoutOption.click();
  }

  async fillGuestDetails(data) {
    const map = {
      firstname: data.firstName,
      lastname: data.lastName,
      email: data.email,
      telephone: data.telephone,
      address_1: data.address,
      city: data.city,
      postcode: data.postcode,
    };
    for (const [name, value] of Object.entries(map)) {
      const el = this.field(name);
      if (await el.count()) await el.fill(value);
    }
  }

  async continueIfAvailable() {
    if (await this.continueButtons.count()) {
      await this.continueButtons.last().click();
      return true;
    }
    return false;
  }
}

module.exports = { CheckoutPage };
