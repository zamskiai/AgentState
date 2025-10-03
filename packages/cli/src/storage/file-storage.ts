import { promises as fs } from 'fs';
import path from 'path';
import glob from 'fast-glob';
import type { IStorage, FileEvent } from '@agentstate/core';
import { StorageError } from '@agentstate/core';

/**
 * Filesystem-based storage implementation for CLI
 */
export class FileStorage implements IStorage {
  constructor(private root: string = process.cwd()) {}

  async read(filePath: string): Promise<string> {
    try {
      const fullPath = this.resolvePath(filePath);
      return await fs.readFile(fullPath, 'utf-8');
    } catch (error) {
      throw new StorageError(
        `Failed to read file ${filePath}: ${(error as Error).message}`,
        'Check that the file exists and you have read permissions'
      );
    }
  }

  async write(filePath: string, content: string): Promise<void> {
    try {
      const fullPath = this.resolvePath(filePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, 'utf-8');
    } catch (error) {
      throw new StorageError(
        `Failed to write file ${filePath}: ${(error as Error).message}`,
        'Check that you have write permissions'
      );
    }
  }

  async list(pattern: string): Promise<string[]> {
    try {
      const results = await glob(pattern, {
        cwd: this.root,
        absolute: false,
        onlyFiles: true,
      });
      return results;
    } catch (error) {
      throw new StorageError(
        `Failed to list files with pattern ${pattern}: ${(error as Error).message}`
      );
    }
  }

  async exists(filePath: string): Promise<boolean> {
    try {
      const fullPath = this.resolvePath(filePath);
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  // TODO: Implement file watching using chokidar
  watch?(_filePath: string, _callback: (event: FileEvent) => void): void {
    throw new Error('File watching not yet implemented');
  }

  private resolvePath(filePath: string): string {
    return path.isAbsolute(filePath)
      ? filePath
      : path.join(this.root, filePath);
  }
}
