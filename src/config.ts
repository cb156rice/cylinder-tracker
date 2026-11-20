// Public IDs only. Nothing in this file is secret: it ships to every browser.
// Secrets (Gmail app password, Anthropic key) live in the private repo's Actions secrets.
export const config = {
  emailjs: {
    serviceId: 'service_lqvmtqg',
    templateId: 'template_wfqbb2g',
    publicKey: 'H1Q42aO8GCaKtk5Qn',
  },
  trackerAddress: 'cylindertracker1@gmail.com',
  dataRepo: { owner: 'cb156rice', name: 'cylinder-tracker-data' },
  // Admin login (src/store/googleLogin.ts). Both IDs are public; access is decided by who the
  // Sheet is shared with. Leave empty to show the "not set up yet" message on the login page.
  google: {
    /** OAuth client ID of type "Web application" (…apps.googleusercontent.com). */
    clientId: '',
    /** ID of the private Sheet whose cell A1 holds the GitHub token (from its URL: /d/<id>/edit). */
    sheetId: '',
    /** Only accounts at this domain can sign in. */
    domain: 'rice.edu',
  },
}
