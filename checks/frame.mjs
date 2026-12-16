import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import hashes from './scene-hashes.json' with { type: 'json' }

// 0.5.4 removed the boat. Keep the historical PNGs, compare affected views
// against the exact PNG digests captured separately from unmodified 0.6.1.
export async function checkFrame(file, bytes, record) {
  if (record) {
    await writeFile(file, bytes)
    if (hashes[file]) {
      delete hashes[file]
      await writeFile('checks/scene-hashes.json', JSON.stringify(hashes,null,2) + '\n')
    }
  } else if (hashes[file]) {
    assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[file], 'Mismatch ' + file)
  } else {
    assert.ok(bytes.equals(await readFile(file)), 'Mismatch ' + file)
  }
}
