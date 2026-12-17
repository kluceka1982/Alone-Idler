import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import hashes from './scene-hashes.json' with { type: 'json' }

// Keep the historical PNGs when recording a new set of digests.
export async function checkFrame(file, bytes, record) {
  if (process.argv.includes('--record-hashes')) {
    if (!bytes.equals(await readFile(file))) hashes[file] = createHash('sha256').update(bytes).digest('hex')
    else delete hashes[file]
  } else if (record) {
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

export async function saveHashes() {
  if (process.argv.includes('--record-hashes')) {
    await writeFile('checks/scene-hashes.json', JSON.stringify(hashes,null,2)+'\n')
  }
}
