import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  basePath: '/wedding-invitation-blue',
  allowedDevOrigins: ['monastery-armed-collapse.ngrok-free.dev', '*.ngrok-free.dev'],
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
  output: 'standalone',
  experimental: {
    agentUpgrade: 'security',
  },
  images: {
    loader: 'custom',
    loaderFile: './figma-image-loader.ts',
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost/wedding-invitation-blue',
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
