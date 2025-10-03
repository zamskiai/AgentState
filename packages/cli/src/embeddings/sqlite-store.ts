import Database from 'better-sqlite3';
import type { IEmbeddingStore, SearchResult } from '@agentstate/core';

/**
 * SQLite-based embedding store for vector similarity search
 * Uses simple cosine similarity - for production, consider using a proper vector DB
 */
export class SQLiteEmbeddingStore implements IEmbeddingStore {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.initialize();
  }

  private initialize(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS embeddings (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        embedding BLOB NOT NULL,
        metadata TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_created_at ON embeddings(created_at);
    `);
  }

  async add(
    id: string,
    text: string,
    metadata: Record<string, any>
  ): Promise<void> {
    // For now, use a simple text-based embedding (character frequency)
    // In production, use OpenAI embeddings or local models like sentence-transformers
    const embedding = this.simpleEmbed(text);
    const embeddingBlob = Buffer.from(new Float32Array(embedding).buffer);

    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO embeddings (id, text, embedding, metadata, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      text,
      embeddingBlob,
      JSON.stringify(metadata),
      Date.now()
    );
  }

  async search(query: string, limit: number): Promise<SearchResult[]> {
    const queryEmbedding = this.simpleEmbed(query);

    const stmt = this.db.prepare(`
      SELECT id, text, embedding, metadata
      FROM embeddings
    `);

    const rows = stmt.all() as Array<{
      id: string;
      text: string;
      embedding: Buffer;
      metadata: string;
    }>;

    // Calculate cosine similarity
    const results = rows.map((row) => {
      const embedding = new Float32Array(row.embedding.buffer);
      const score = this.cosineSimilarity(queryEmbedding, Array.from(embedding));

      return {
        id: row.id,
        text: row.text,
        score,
        metadata: JSON.parse(row.metadata),
      };
    });

    // Sort by score descending and take top N
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  async clear(): Promise<void> {
    this.db.exec('DELETE FROM embeddings');
  }

  async remove(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM embeddings WHERE id = ?');
    stmt.run(id);
  }

  close(): void {
    this.db.close();
  }

  /**
   * Simple embedding based on character frequency
   * Replace with proper embeddings (OpenAI, Cohere, local models) for production
   */
  private simpleEmbed(text: string): number[] {
    const vector = new Array(128).fill(0);
    const normalized = text.toLowerCase();

    // Character frequency
    for (let i = 0; i < normalized.length; i++) {
      const code = normalized.charCodeAt(i) % 128;
      vector[code]++;
    }

    // Normalize
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return magnitude > 0 ? vector.map((v) => v / magnitude) : vector;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(magA) * Math.sqrt(magB);
    return magnitude > 0 ? dotProduct / magnitude : 0;
  }
}
