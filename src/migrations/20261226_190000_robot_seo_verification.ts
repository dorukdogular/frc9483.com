import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// SEO fields on robots (seo_* + robots_locales) and the search engine verification codes in site settings.
// Every statement can run twice: the build runs migrations in parallel.
const once = (statement: string) => `DO $$ BEGIN ${statement}; EXCEPTION WHEN duplicate_object OR duplicate_table OR unique_violation THEN null; END $$;`

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "robots" ADD COLUMN IF NOT EXISTS "seo_image_id" integer;
    ALTER TABLE "robots" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "verification_google" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "verification_bing" varchar;`)
  await db.execute(
    sql.raw(
      [
        once(`CREATE TABLE "robots_locales" ("seo_title" varchar, "seo_description" varchar, "id" serial PRIMARY KEY NOT NULL, "_locale" "public"."_locales" NOT NULL, "_parent_id" integer NOT NULL)`),
        once(`ALTER TABLE "robots_locales" ADD CONSTRAINT "robots_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."robots"("id") ON DELETE cascade`),
        once(`ALTER TABLE "robots" ADD CONSTRAINT "robots_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null`),
      ].join('\n'),
    ),
  )
  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "robots_locales_locale_parent_id_unique" ON "robots_locales" USING btree ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "robots_locales_parent_id_idx" ON "robots_locales" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "robots_seo_seo_image_idx" ON "robots" USING btree ("seo_image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "robots_locales" CASCADE;
    DROP INDEX IF EXISTS "robots_seo_seo_image_idx";
    ALTER TABLE "robots" DROP CONSTRAINT IF EXISTS "robots_seo_image_id_media_id_fk";
    ALTER TABLE "robots" DROP COLUMN IF EXISTS "seo_image_id";
    ALTER TABLE "robots" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "verification_google";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "verification_bing";`)
}
