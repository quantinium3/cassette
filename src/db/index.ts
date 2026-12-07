import { env } from 'cloudflare:workers';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from './schema';

export async function withDb<T>(query: (db: NodePgDatabase<typeof schema>) => Promise<T>) {
	const client = new Client({ connectionString: env.DATABASE_URL });
	await client.connect();
	try {
		return await query(drizzle(client, { schema }));
	} finally {
		await client.end();
	}
}
