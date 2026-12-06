import { afterEach, describe, expect, it } from "vite-plus/test";

import {
  commonMessages,
  getUiLocale,
  resetUiLocale,
  setUiLocale,
  translateMessage,
  translateServerText,
} from "./index";

describe("i18n", () => {
  afterEach(() => {
    resetUiLocale();
  });

  it("defaults to English under Vitest and switches locales dynamically", () => {
    expect(getUiLocale()).toBe("en");
    expect(translateMessage(commonMessages, "action.save")).toBe("Save");

    setUiLocale("zh-CN");
    expect(getUiLocale()).toBe("zh-CN");
    expect(translateMessage(commonMessages, "action.save")).toBe("保存");
  });

  it("interpolates template parameters cleanly", () => {
    const catalog = {
      count: { en: "{count} files", "zh-CN": "{count} 个文件" },
    } as const;
    expect(translateMessage(catalog, "count", { count: 4 }, "en")).toBe("4 files");
    expect(translateMessage(catalog, "count", { count: 4 }, "zh-CN")).toBe("4 个文件");
  });

  it("translates known server status and error strings only in zh-CN", () => {
    expect(translateServerText("Running", "en")).toBe("Running");
    expect(translateServerText("Running", "zh-CN")).toBe("运行中");
    expect(translateServerText("Invalid pairing code.", "zh-CN")).toBe("配对码无效");
    expect(translateServerText("Connection failed: ECONNREFUSED", "zh-CN")).toBe(
      "连接失败：ECONNREFUSED",
    );
  });
});
