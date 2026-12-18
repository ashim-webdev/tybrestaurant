/**
 * DATABASE — one shared MongoDB connection for the whole server.
 *
 * Settings come from .env.local (see .env.example):
 *   MONGODB_URI  the Atlas connection string ("mongodb+srv://...")
 *   MONGODB_DB   database name, defaults to "talent_yummy_bite"
 *
 * The connection is kept on globalThis so dev hot-reloads and serverless
 * warm starts reuse it instead of opening a new one each time.
 */
import { MongoClient, type Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _tybMongo: Promise<MongoClient> | undefined;
}

export function hasDatabase() {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!globalThis._tybMongo) {
    globalThis._tybMongo = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, ignoreUndefined: true }) // empty optional fields are left out, not saved as null
      .connect()
      .catch((err) => {
        globalThis._tybMongo = undefined; // let the next request try again
        throw err;
      });
  }
  const client = await globalThis._tybMongo;
  return client.db(process.env.MONGODB_DB || "talent_yummy_bite");
}

/**
 * Runs a read again (up to 2 more times) when the connection drops mid-way,
 * e.g. Atlas resetting TLS on a flaky network. Only for reads: retrying a
 * write could save it twice.
 */
export async function withRetry<T>(read: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await read();
    } catch (err) {
      const name = (err as Error)?.name ?? "";
      const transient = name === "MongoNetworkError" || name === "MongoPoolClearedError" || name === "MongoServerSelectionError";
      if (!transient || i >= tries) throw err;
      // Drop the cached client so the next try opens fresh connections.
      const stale = globalThis._tybMongo;
      globalThis._tybMongo = undefined;
      stale?.then((c) => c.close()).catch(() => {});
      await new Promise((r) => setTimeout(r, 400 * i));
    }
  }
}
