import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const uid = "00000000-0000-4000-8000-000000000001";
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE authenticated;
    CREATE ROLE anon;
    CREATE SCHEMA auth;
    CREATE SCHEMA private;
    CREATE SCHEMA storage;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
      $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    CREATE TABLE public.administradores (user_id uuid, ativo boolean);
    CREATE TABLE public.community_members (user_id uuid, suspended_until timestamptz);
    INSERT INTO public.community_members VALUES ('${uid}', now() + interval '1 day');
    CREATE FUNCTION private.is_admin_ativo(_user_id uuid) RETURNS boolean
      LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public AS
      $$ SELECT EXISTS(SELECT 1 FROM administradores WHERE user_id = _user_id AND ativo) $$;
    CREATE FUNCTION private.community_not_suspended(_user_id uuid) RETURNS boolean
      LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public AS $$
      SELECT private.is_admin_ativo(_user_id) OR NOT EXISTS (
        SELECT 1 FROM public.community_members cm WHERE cm.user_id = _user_id
        AND cm.suspended_until IS NOT NULL AND cm.suspended_until > now()
      ); $$;
    CREATE TABLE public.feed_posts (id integer);
    CREATE TABLE public.feed_comments (id integer);
    CREATE TABLE public.feed_likes (id integer);
    CREATE TABLE storage.objects (id integer, bucket_id text);
    INSERT INTO feed_posts VALUES (1);
    INSERT INTO feed_comments VALUES (1);
    INSERT INTO feed_likes VALUES (1);
    INSERT INTO storage.objects VALUES (1, 'feed-photos'), (2, 'community-photos');
    GRANT USAGE ON SCHEMA auth, private, storage TO authenticated, anon;
    GRANT SELECT, INSERT ON feed_posts, feed_comments, feed_likes, storage.objects TO authenticated, anon;
  `);
  for (const table of ["public.feed_posts", "public.feed_comments", "public.feed_likes", "storage.objects"]) {
    await db.exec(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;
      CREATE POLICY existing_access ON ${table} FOR ALL TO authenticated
      USING (coalesce(current_setting('test.community_access', true), 'true') = 'true')
      WITH CHECK (coalesce(current_setting('test.community_access', true), 'true') = 'true');`);
  }
  await db.exec(readFileSync("drizzle/migrations/0033_feed_suspension_access_restrictions.sql", "utf8"));
});

afterAll(async () => { await db?.close(); });

async function session(suspended: boolean, admin = false, access = true) {
  await db.exec(`RESET ROLE;
    UPDATE community_members SET suspended_until = ${suspended ? "now() + interval '1 day'" : "now() - interval '1 second'"};
    DELETE FROM administradores;
    ${admin ? `INSERT INTO administradores VALUES ('${uid}', true);` : ""}
    SET request.jwt.claim.sub = '${uid}';
    SET test.community_access = '${access}';
    SET ROLE authenticated;`);
}

describe("suspensão no Feed aplicada pelo PostgreSQL", () => {
  it.each(["feed_posts", "feed_comments", "feed_likes"])("bloqueia a leitura de %s para suspensos", async (table) => {
    await session(true);
    expect((await db.query(`SELECT * FROM public.${table}`)).rows).toHaveLength(0);
    await session(false);
    expect((await db.query(`SELECT * FROM public.${table}`)).rows.length).toBeGreaterThan(0);
  });

  it("bloqueia fotos do Feed sem afetar outros buckets", async () => {
    await session(true);
    expect((await db.query("SELECT id FROM storage.objects WHERE bucket_id = 'feed-photos'")).rows).toHaveLength(0);
    expect((await db.query("SELECT id FROM storage.objects WHERE bucket_id = 'community-photos'")).rows).toHaveLength(1);
    await session(false);
    expect((await db.query("SELECT id FROM storage.objects WHERE bucket_id = 'feed-photos'")).rows).toHaveLength(1);
  });

  it("recusa novas curtidas de suspensos e permite participantes ativos", async () => {
    await session(true);
    await expect(db.exec("INSERT INTO feed_likes VALUES (2)")).rejects.toThrow(/row-level security/);
    await session(false);
    await expect(db.exec("INSERT INTO feed_likes VALUES (2)")).resolves.toBeDefined();
  });

  it("preserva a moderação de administradores ativos", async () => {
    await session(true, true);
    expect((await db.query("SELECT * FROM feed_posts")).rows).toHaveLength(1);
    expect((await db.query("SELECT * FROM storage.objects WHERE bucket_id = 'feed-photos'")).rows).toHaveLength(1);
    await expect(db.exec("INSERT INTO feed_likes VALUES (3)")).resolves.toBeDefined();
  });

  it("não concede acesso onde a política existente já o recusa", async () => {
    await session(false, false, false);
    expect((await db.query("SELECT * FROM feed_posts")).rows).toHaveLength(0);
    await expect(db.exec("INSERT INTO feed_likes VALUES (4)")).rejects.toThrow(/row-level security/);
  });

  it("continua sem liberar leituras para visitantes", async () => {
    await db.exec("RESET ROLE; SET ROLE anon;");
    expect((await db.query("SELECT * FROM feed_posts")).rows).toHaveLength(0);
    expect((await db.query("SELECT * FROM storage.objects")).rows).toHaveLength(0);
  });
});