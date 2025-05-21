import { Logger } from "../src/utils/logger";

describe("Logger", () => {
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it("should log info messages", () => {
    Logger.info("Testing info");
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining("[INFO]"),
      expect.anything()
    );
  });

  it("should log warning messages", () => {
    Logger.warn("Testing warn");
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining("[WARNING]"),
      expect.anything()
    );
  });

  it("should log error messages", () => {
    Logger.error("Testing error");
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining("[ERROR]"),
      expect.anything()
    );
  });
});
