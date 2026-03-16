import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const projectRoot = process.cwd();
const sourceRoot = join(projectRoot, 'src');
const textExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.css', '.html']);

function collectTextFiles(dirPath: string): string[] {
  return readdirSync(dirPath).flatMap((entry) => {
    const entryPath = join(dirPath, entry);
    const stats = statSync(entryPath);

    if (stats.isDirectory()) {
      return collectTextFiles(entryPath);
    }

    return textExtensions.has(extname(entryPath)) ? [entryPath] : [];
  });
}

describe('frontend source encoding', () => {
  it('stores source files as valid UTF-8', () => {
    const files = [...collectTextFiles(sourceRoot), join(projectRoot, 'index.html')];

    expect(() => {
      files.forEach((filePath) => {
        new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(filePath));
      });
    }).not.toThrow();
  });
});
