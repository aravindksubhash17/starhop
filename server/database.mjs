import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';

// Implement the small subset of the D1 interface used by the game.
export function openRooms() {
  const db = new DatabaseSync(':memory:');
  const schema = new URL('../drizzle/', import.meta.url);
  for (const file of readdirSync(schema).filter(s => s.endsWith('.sql')).sort()) {
    db.exec(readFileSync(new URL(file, schema), 'utf8'));
  }
  return {
    close: () => db.close(),
    prepare(sql) {
      const query = db.prepare(sql);
      return {
        bind(...values) {
          return {
            run: () => ({ meta: query.run(...values) }),
            first: () => query.get(...values)
          };
        }
      };
    }
  };
}
