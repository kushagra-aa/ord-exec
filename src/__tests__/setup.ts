import { vi } from "vitest";

vi.mock("../utils/sleep", () => ({
  sleep: () => Promise.resolve(),
}));
