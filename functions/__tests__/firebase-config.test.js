const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "../..");

describe("Firebase project configuration", () => {
  test("binds the repository to the DoughDude project", () => {
    const rc = JSON.parse(fs.readFileSync(path.join(root, ".firebaserc"), "utf8"));

    expect(rc.projects.default).toBe("doughdude");
  });

  test("configures Auth, Hosting, and Cloud Functions", () => {
    const config = JSON.parse(fs.readFileSync(path.join(root, "firebase.json"), "utf8"));

    expect(config.auth.providers.emailPassword).toBe(true);
    expect(config.functions).toMatchObject({
      source: "functions",
      runtime: "nodejs22",
    });
    expect(config.hosting).toMatchObject({
      public: "hosting/public",
      cleanUrls: true,
    });
  });

  test("includes a deployable Hosting landing page", () => {
    const page = fs.readFileSync(path.join(root, "hosting/public/index.html"), "utf8");

    expect(page).toContain("DoughDude");
  });
});
