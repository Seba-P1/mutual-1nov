import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    globals: false,
    env: {
      SUPABASE_SERVICE_ROLE_KEY: 'test-supabase-service-role-key-never-use-in-prod-12345',
      QR_SIGNING_SECRET: 'test-qr-signing-secret-key-must-be-min-16-chars',
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    },
    coverage: {
      enabled: false,
    },
  },
});
