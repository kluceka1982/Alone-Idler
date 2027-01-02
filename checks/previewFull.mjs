import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { fullWatch } from './fullWatch.mjs'

// Keep the full watch on its own loopback origin and in the trial slot.
// Reloads, language switches and subsequent visits retain the player's edits.
const seed=JSON.stringify(fullWatch()).replaceAll('<','\\u003c')
const server=await preview({
  preview:{host:'127.0.0.1',port:5194},
  plugins:[{
    name:'alone-test-watch',
    configurePreviewServer({middlewares}) {
      middlewares.use((request,response,next)=>{
        if(request.url!=='/probe') return next()
        const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
        response.setHeader('Content-Type','text/html; charset=utf-8')
        response.setHeader('Cache-Control','no-store')
        response.end(html.replace('<head>',()=>`<head><script>
          const slot='licht-ueber-der-see:v1:trial'
          if(localStorage.getItem(slot)===null) {
            const state=${seed}
            state.savedAt=Date.now()
            localStorage.setItem(slot,JSON.stringify(state))
            if(!localStorage.getItem('alone:language')) localStorage.setItem('alone:language','de')
          }
          history.replaceState(null,'','/?wache=flut')
          window.addEventListener('load',()=>{
            const journal=document.getElementById('journal')
            if(!document.querySelector('dialog[open]')) journal.click()
          })
        </script>`))
      })
    },
  }],
})
console.log(server.resolvedUrls.local[0]+'probe')
