import mongoose from "mongoose";
import connectDB from "../../src/config/database";
import { Logger } from "../../src/utils/logger";

jest.mock("mongoose", () => ({
  connect: jest.fn(),
}));

jest.mock("../../src/utils/logger", () => ({
  Logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("connectDB", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should log info when connection is successful", async () => {
    (mongoose.connect as jest.Mock).mockResolvedValueOnce({});

    await connectDB();

    expect(mongoose.connect).toHaveBeenCalled();
    expect(Logger.info).toHaveBeenCalledWith("Connected successfully");
  });

  it("should log error and exit process on connection failure", async () => {
    const exitSpy = jest
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);

    (mongoose.connect as jest.Mock).mockRejectedValueOnce(
      new Error("Connection failed")
    );

    await connectDB();

    expect(Logger.error).toHaveBeenCalledWith(
      "Can not connect to database, please check your connection and try again",
      "Connection failed"
    );
    expect(exitSpy).toHaveBeenCalledWith(1);

    exitSpy.mockRestore();
  });

  it("should handle unknown errors gracefully", async () => {
    const exitSpy = jest
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);

    (mongoose.connect as jest.Mock).mockRejectedValueOnce("some error");

    await connectDB();

    expect(Logger.error).toHaveBeenCalledWith(
      "An unknown error occured while connecting to the database"
    );
    expect(exitSpy).toHaveBeenCalledWith(1);

    exitSpy.mockRestore();
  });
});
