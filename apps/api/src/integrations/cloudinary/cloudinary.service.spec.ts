import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppEnv } from '@/config/env.schema';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';

describe('CloudinaryService', () => {
  it('reports unconfigured and throws ServiceUnavailableException when credentials are missing', () => {
    const config = {
      get: jest.fn(() => undefined),
    } as unknown as ConfigService<AppEnv, true>;

    const service = new CloudinaryService(config);

    expect(service.isConfigured()).toBe(false);
    expect(() => service.createSignedUploadParams({ folder: 'destinations' })).toThrow(
      ServiceUnavailableException,
    );
  });

  it('generates signed upload parameters without exposing the API secret', () => {
    const values: Record<string, string> = {
      CLOUDINARY_CLOUD_NAME: 'sl-travel-demo',
      CLOUDINARY_API_KEY: 'demo-api-key',
      CLOUDINARY_API_SECRET: 'super-secret-value-never-return',
    };
    const config = {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService<AppEnv, true>;

    const service = new CloudinaryService(config);
    const params = service.createSignedUploadParams({
      folder: '/camping-sites/',
      resourceType: 'image',
    });

    expect(service.isConfigured()).toBe(true);
    expect(params.cloudName).toBe('sl-travel-demo');
    expect(params.apiKey).toBe('demo-api-key');
    expect(params.folder).toBe('camping-sites');
    expect(params.signature).toMatch(/^[a-f0-9]{40}$/);
    expect(JSON.stringify(params)).not.toContain('super-secret-value-never-return');
  });
});
