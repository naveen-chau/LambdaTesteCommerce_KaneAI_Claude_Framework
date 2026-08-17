class RegisterPage {
   /**
     * @param {import('@playwright/test').Page} page
     */
  constructor(page) {
    this.page = page;
  }

  field(label, fallbackName) {
    return this.page.getByLabel(label, { exact: false }).first()
      .or(this.page.locator(`input[name="${fallbackName}"]`).first());
  }

  async open() {
    await this.page.goto('/index.php?route=account/register');
  }

  async fillRegistration({ firstName, lastName, email, telephone, password, confirmPassword }) {
    await this.field('First Name', 'firstname').fill(firstName);
    await this.field('Last Name', 'lastname').fill(lastName);
    await this.field('E-Mail', 'email').fill(email);
    await this.field('Telephone', 'telephone').fill(telephone);
    await this.field('Password', 'password').fill(password);
    await this.field('Password Confirm', 'confirm').fill(confirmPassword || password);
  }

  async CheckPrivacyPolicy() {
   await this.page.locator("//label[@for='input-agree']").click();
    
  } 
  async submit() {
    await this.page.getByRole('button', { name: /Continue/i }).last().click();  
  } 
}

module.exports = { RegisterPage };
