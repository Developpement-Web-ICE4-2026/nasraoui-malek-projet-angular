import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StorageService } from '../dist/storage.service.js';

const keys = ['APP_MODE', 'STORAGE_ENDPOINT', 'STORAGE_PUBLIC_ENDPOINT', 'STORAGE_REGION',
  'STORAGE_BUCKET', 'STORAGE_ACCESS_KEY', 'STORAGE_SECRET_KEY', 'STORAGE_SECRET_FILE'];

test('hosted storage accepts only an explicitly configured private R2 endpoint and bucket', () => {
  const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const settings = () => new StorageService({}).config();
  try {
    for (const key of keys) delete process.env[key];
    Object.assign(process.env, {
      APP_MODE: 'hosted', STORAGE_ENDPOINT: `https://${'a'.repeat(32)}.r2.cloudflarestorage.com`,
      STORAGE_REGION: 'auto', STORAGE_BUCKET: 'selmi-dev-private',
      STORAGE_ACCESS_KEY: 'test-key', STORAGE_SECRET_KEY: 'test-secret',
    });
    assert.equal(settings().hosted, true);
    process.env.STORAGE_ENDPOINT = 'https://example.com';
    assert.throws(settings);
    process.env.STORAGE_ENDPOINT = `https://${'a'.repeat(32)}.r2.cloudflarestorage.com`;
    process.env.STORAGE_PUBLIC_ENDPOINT = 'https://example.com';
    assert.throws(settings);
    delete process.env.STORAGE_PUBLIC_ENDPOINT;
    delete process.env.STORAGE_BUCKET;
    assert.throws(settings);
    process.env.APP_MODE = 'local';
    process.env.STORAGE_ENDPOINT = 'http://minio:9000';
    process.env.STORAGE_REGION = 'us-east-1';
    assert.equal(settings().hosted, false);
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key]; else process.env[key] = saved[key];
    }
  }
});
