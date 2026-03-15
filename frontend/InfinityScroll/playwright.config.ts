import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  timeout: 120000,
  expect: {
    timeout: 15000,
  },
  use: {
    baseURL: 'http://127.0.0.1:4200',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command:
        'dotnet run --project ../../backend/InfinityScroll/InfinityScroll/InfinityScroll.csproj --urls http://localhost:5218',
      url: 'http://localhost:5218/api/v1/users?PageNumber=1&PageSize=1',
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: 'npm run start',
      url: 'http://127.0.0.1:4200',
      reuseExistingServer: true,
      timeout: 120000,
    },
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
