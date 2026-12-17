/** @type {import('@playwright/test').PlaywrightTestConfig} */
module.exports = {
  testDir: "./tests",
  timeout: 60000,
  use: {
    headless: true,
    video: "on"
  },
  reporter: [["line"]]
};
