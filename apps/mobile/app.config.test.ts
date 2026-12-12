import { afterEach, expect, it, vi } from "vite-plus/test";

import appleAppSiteAssociation from "../web/public/.well-known/apple-app-site-association.json";
import assetLinks from "../web/public/.well-known/assetlinks.json";

// Keep config parsing independent of local env files and build credentials.
vi.mock("../../scripts/lib/public-config.ts", () => ({
  loadRepoEnv: () => ({
    APP_VARIANT: process.env.APP_VARIANT,
    LANCER_MOBILE_LINK_HOST: process.env.LANCER_MOBILE_LINK_HOST,
    LANCER_APPLE_TEAM_ID: process.env.LANCER_APPLE_TEAM_ID,
  }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

async function loadConfig(variant: string | undefined, host?: string, team?: string) {
  vi.resetModules();
  vi.stubEnv("APP_VARIANT", variant);
  vi.stubEnv("LANCER_MOBILE_LINK_HOST", host);
  vi.stubEnv("LANCER_APPLE_TEAM_ID", team);
  return (await import("./app.config.ts")).default;
}

it.each(["prod", ""])("rejects APP_VARIANT=%j before selecting production IDs", async (value) => {
  await expect(loadConfig(value)).rejects.toThrow(
    "APP_VARIANT must be development, preview, or production.",
  );
});

it.each([
  [undefined, "ai.lancer.harness"],
  ["development", "ai.lancer.harness.dev"],
  ["preview", "ai.lancer.harness.preview"],
  ["production", "ai.lancer.harness"],
])("keeps the iOS and Android identifiers for APP_VARIANT=%j", async (value, identifier) => {
  const config = await loadConfig(value);
  expect(config.ios?.bundleIdentifier).toBe(identifier);
  expect(config.android?.package).toBe(identifier);
  expect(config.ios?.associatedDomains).toEqual([]);
  expect(config.ios?.appleTeamId).toBeUndefined();
  expect(config.android?.intentFilters).toEqual([]);

  const host = "links.example.invalid";
  const linked = await loadConfig(value, host, "TESTTEAM01");
  expect(linked.ios?.bundleIdentifier).toBe(identifier);
  expect(linked.android?.package).toBe(identifier);
  expect(linked.ios?.appleTeamId).toBe("TESTTEAM01");
  expect(linked.ios?.associatedDomains).toEqual([`applinks:${host}`]);
  expect(linked.android?.intentFilters).toEqual([
    {
      action: "VIEW",
      autoVerify: true,
      data: [{ scheme: "https", host, pathPrefix: "/threads/" }],
      category: ["BROWSABLE", "DEFAULT"],
    },
  ]);
});

// Only the development Lancer app is registered in the bundled web associations.
it("matches the development identifiers in both thread-link association files", async () => {
  const config = await loadConfig("development", "links.example.invalid", "ARK85ZXQ4Z");
  expect(appleAppSiteAssociation.applinks.details[0]?.appIDs).toContain(
    `${config.ios?.appleTeamId}.${config.ios?.bundleIdentifier}`,
  );
  expect(appleAppSiteAssociation.applinks.details[0]?.components).toContainEqual({
    "/": "/threads/*",
  });
  expect(assetLinks.map((link) => link.target.package_name)).toContain(config.android?.package);
});
