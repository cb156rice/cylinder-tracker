// Public IDs only. Nothing in this file is secret: it ships to every browser.
// Secrets (Gmail app password, Anthropic key) live in the private repo's Actions secrets.
export const config = {
  emailjs: {
    serviceId: 'service_lqvmtqg',
    templateId: 'template_wfqbb2g',
    publicKey: 'H1Q42aO8GCaKtk5Qn',
  },
  trackerAddress: 'cylindertracker1@gmail.com',
  /** Demo only: shows "Fill test report" on the public form. Set to false after the demo. */
  testReportButton: true,
  /** Web app URL of the tracker relay (relay/Code.gs, …/exec). Empty = reports go by email only. */
  reportRelay: 'https://script.google.com/macros/s/AKfycbwW_ymOup2Gdg8cblUz1VFbHrG5Uwl6haTyslBLFExSY-C8IK6Y_75A8pPaCohXmviT/exec',
  dataRepo: { owner: 'cb156rice', name: 'cylinder-tracker-data' },
  // Admin login (src/store/googleLogin.ts). Both IDs are public; access is decided by who the
  // Sheet is shared with. Leave empty to show the "not set up yet" message on the login page.
  google: {
    /** OAuth client ID of type "Web application" (…apps.googleusercontent.com). */
    clientId: '244960626664-6qj7kr3uorf3j062qsuvjd1ui596htqm.apps.googleusercontent.com',
    /** ID of the private Sheet whose cell A1 holds the GitHub token (from its URL: /d/<id>/edit). */
    sheetId: '11Y0ooJ79HoQZmdCjX7T2fu0wIc3GQZ8TKE7q7OKu0is',
    /** Only accounts at this domain can sign in. */
    domain: 'rice.edu',
  },
}
