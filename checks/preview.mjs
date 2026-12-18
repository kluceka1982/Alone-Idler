// Select the probe again on every navigation, including save/reload tests.
export const previewPlugins=process.argv.includes('--preview-4x')?[{
  name:'room-preview',
  transformIndexHtml:html=>html.replace('<option value="4">','<option value="4" selected>'),
}]:[]
