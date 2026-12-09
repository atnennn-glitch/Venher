import { neon } from '@neondatabase/serverless';

let database;
let schemaReady;

const numericColumns = new Set(['price', 'amount', 'revision']);

function normalizeRows(rows) {
  return rows.map(row => Object.fromEntries(Object.entries(row).map(([key, value]) => [
    key,
    numericColumns.has(key) && value !== null ? Number(value) : value,
  ])));
}

function postgresQuery(sqliteQuery) {
  let parameter = 0;
  return sqliteQuery
    .replace(/\bend\b/g, '"end"')
    .replace(/\?/g, () => `$${++parameter}`);
}

function adapter(sql) {
  return {
    prepare(query) {
      const statement = postgresQuery(query);
      const prepared = values => ({
        bind: (...nextValues) => prepared(nextValues),
        first: async () => normalizeRows(await sql.query(statement, values))[0] ?? null,
        all: async () => ({ results: normalizeRows(await sql.query(statement, values)) }),
        run: async () => ({meta:{changes:(await sql.query(statement,values,{fullResults:true})).rowCount}}),
        transactionQuery: () => sql.query(statement, values),
      });
      return prepared([]);
    },
    async batch(statements) {
      const results = await sql.transaction(statements.map(statement=>statement.transactionQuery()),{fullResults:true});
      return results.map(result=>({results:normalizeRows(result.rows),meta:{changes:result.rowCount}}));
    },
  };
}

async function ensureSchema(sql) {
  await sql.query(`
    CREATE TABLE IF NOT EXISTS smart_visit_observations (
      user_id TEXT NOT NULL,
      event_key TEXT NOT NULL,
      observed_at TEXT,
      PRIMARY KEY (user_id, event_key)
    )
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS deals (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      contact TEXT NOT NULL DEFAULT '',
      pipeline TEXT NOT NULL,
      source TEXT NOT NULL,
      stage TEXT NOT NULL,
      package TEXT NOT NULL DEFAULT '',
      manager TEXT NOT NULL DEFAULT '',
      price BIGINT NOT NULL DEFAULT 0,
      plan TEXT NOT NULL DEFAULT 'full',
      created TEXT NOT NULL,
      closed TEXT NOT NULL DEFAULT '',
      start TEXT NOT NULL DEFAULT '',
      "end" TEXT NOT NULL DEFAULT '',
      training TEXT NOT NULL DEFAULT 'active',
      due TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      parent TEXT NOT NULL DEFAULT '',
      external_id TEXT UNIQUE,
      revision INTEGER NOT NULL DEFAULT 1,
      email TEXT NOT NULL DEFAULT '',
      booking_time TEXT NOT NULL DEFAULT '',
      sale_source TEXT NOT NULL DEFAULT '',
      keyword TEXT NOT NULL DEFAULT '',
      lead_origin TEXT NOT NULL DEFAULT '',
      review_host TEXT NOT NULL DEFAULT '',
      audience_type TEXT NOT NULL DEFAULT '',
      request_text TEXT NOT NULL DEFAULT ''
    )
  `);
  await sql.query("ALTER TABLE deals ADD COLUMN IF NOT EXISTS sale_source TEXT NOT NULL DEFAULT ''");
  await sql.query("ALTER TABLE deals ADD COLUMN IF NOT EXISTS keyword TEXT NOT NULL DEFAULT ''");
  await sql.query("ALTER TABLE deals ADD COLUMN IF NOT EXISTS lead_origin TEXT NOT NULL DEFAULT ''");
  await sql.query("ALTER TABLE deals ADD COLUMN IF NOT EXISTS review_host TEXT NOT NULL DEFAULT ''");
  await sql.query("ALTER TABLE deals ADD COLUMN IF NOT EXISTS audience_type TEXT NOT NULL DEFAULT ''");
  await sql.query("ALTER TABLE deals ADD COLUMN IF NOT EXISTS request_text TEXT NOT NULL DEFAULT ''");
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','funnel_tags','smart_sender_tags','smart_sender_user_id','telegram_username','instagram_username','fbclid','smart_booking_profile','payment_method','confirmed_full_payment','booking_plan_explicit']) {
    await sql.query(`ALTER TABLE deals ADD COLUMN IF NOT EXISTS ${key} TEXT NOT NULL DEFAULT ''`);
  }
  await sql.query(`
    CREATE TABLE IF NOT EXISTS funnel_analytics (
      course TEXT NOT NULL,
      period TEXT NOT NULL,
      month TEXT NOT NULL,
      metrics TEXT NOT NULL,
      PRIMARY KEY (course, period)
    )
  `);
  await sql.query('CREATE INDEX IF NOT EXISTS funnel_analytics_month_idx ON funnel_analytics (month)');
  await sql.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      deal_id TEXT REFERENCES deals(id),
      booking_ref TEXT,
      description TEXT NOT NULL DEFAULT '',
      amount BIGINT NOT NULL,
      date TEXT NOT NULL,
      method TEXT NOT NULL,
      external_id TEXT UNIQUE,
      revision INTEGER NOT NULL DEFAULT 1
    )
  `);
  await sql.query('CREATE INDEX IF NOT EXISTS payments_deal_idx ON payments(deal_id)');
  await sql.query('CREATE INDEX IF NOT EXISTS payments_ref_idx ON payments(booking_ref)');
  await sql.query(`
    CREATE TABLE IF NOT EXISTS crm_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
}

export async function getDatabase() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  if (!database) {
    const sql = neon(process.env.DATABASE_URL);
    database = adapter(sql);
    schemaReady = ensureSchema(sql).catch(error=>{
      database=undefined;
      schemaReady=undefined;
      throw error;
    });
  }
  await schemaReady;
  return database;
}
