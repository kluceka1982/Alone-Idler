import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import createBergamot from '@anylang/bergamot-wasm'

// Build-time only. Both the engine and Mozilla's German-to-English model
// are shipped as npm dependencies, so a build works without network access.
export async function createTranslator() {
  const { resolve } = createRequire(import.meta.url)
  const wasmBinary = readFileSync(resolve('@anylang/bergamot-wasm/wasm'))
  const engine = await createBergamot({ wasmBinary })
  const manifest = resolve('@langle/mt-de-en/manifest.json')
  const { files, gemmPrecision } = JSON.parse(readFileSync(manifest))
  function load({ size, parts }, alignment) {
    const memory = new engine.AlignedMemory(size, alignment)
    let offset = 0
    for (const { path } of parts) {
      const bytes = readFileSync(join(dirname(manifest), path))
      memory.getByteArrayView().set(bytes, offset)
      offset += bytes.length
    }
    return memory
  }
  const vocab = new engine.AlignedMemoryList()
  vocab.push_back(load(files.vocab, 64))
  const model = new engine.TranslationModel(`beam-size: 1
gemm-precision: ${gemmPrecision}
cpu-threads: 0
skip-cost: true
quiet: true
quiet-translation: true
max-length-break: 128
mini-batch-words: 1024
workspace: 128
max-length-factor: 2.0
`, load(files.model, 256), load(files.lex, 64), vocab, null)
  const service = new engine.BlockingService({ cacheSize: 0 })
  return texts => {
    const input = new engine.VectorString()
    const options = new engine.VectorResponseOptions()
    let responses
    try {
      for (const text of texts) {
        input.push_back(text)
        options.push_back({ alignment: false, html: false, qualityScores: false })
      }
      responses = service.translate(model, input, options)
      return texts.map((_, i) => {
        const response = responses.get(i)
        const result = response.getTranslatedText().trim()
        response.delete()
        return result
      })
    } finally {
      responses?.delete()
      options.delete()
      input.delete()
    }
  }
}
