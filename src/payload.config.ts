import { Inquiries } from './collections/Inquiries'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import path from 'node:path'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { SiteSettings } from './SiteSettings'

export default buildConfig({
  admin: { user: Users.slug, importMap: { baseDir: path.resolve('src') } },
  collections: [Users, Media, Products, Inquiries],
  globals: [SiteSettings],
  secret: process.env.PAYLOAD_SECRET || '',
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } }),
  typescript: { outputFile: path.resolve('src/payload-types.ts') },
  sharp,
})
