import { describe, expect, it } from "vitest";
import { analyzeResume } from "./analyze";

const status = (text: string, id: string) => analyzeResume(text).checks.find((c) => c.id === id)?.status;

describe("analyzeResume", () => {
  it("scores empty text 0", () => {
    expect(analyzeResume("  ").score).toBe(0);
  });
  it("flags weak phrases", () => {
    expect(status("- Responsible for various things", "weak")).toBe("warn");
    expect(status("- Built a service", "weak")).toBe("pass");
  });
  it("rewards metrics in bullets", () => {
    expect(status("- Cut latency by 20%\n- Shipped it", "metrics")).toBe("pass");
    expect(status("- Did a thing\n- Did another", "metrics")).toBe("fail");
  });
  it("detects sections and contact", () => {
    const t = "## Summary\n## Experience\n## Skills\n## Education\na@b.co github.com/x";
    expect(status(t, "sections")).toBe("pass");
    expect(status(t, "contact")).toBe("pass");
  });
  it("counts date ranges", () => {
    expect(status("Mar 2022 – Aug 2023, Apr 2024 – Dec 2024, May 2026", "dates")).toBe("pass");
  });
});
