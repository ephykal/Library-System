import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node", // since it's a backend project
  verbose: true,
  rootDir: "./",
  testMatch: ["<rootDir>/tests/**/*.test.ts"], // looks for test files
  moduleFileExtensions: ["ts", "js", "json", "node"],
  transform: {
    "^.+\\.ts$": "ts-jest",
  },
  globals: {
    "ts-jest": {
      tsconfig: "tsconfig.json",
    },
  },
  collectCoverage: true,
  collectCoverageFrom: [
    "src/**/*.{ts,js}",
    "!src/**/index.ts", // skip barrel files
    "!src/config/**", // skip configuration files
    "!src/**/*.d.ts", // skip type definition files
  ],
  coverageDirectory: "coverage",
};

export default config;
