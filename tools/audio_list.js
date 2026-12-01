// Lists every audio file the site needs: node tools/audio_list.js > audio_list.json
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
['data/helpers.js', 'data/vocab.js', 'data/vocab2.js', 'data/vocab3.js', 'data/listen.js', 'data/listen2.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx));
const slug = w => w.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const out = {};
ctx.VOCAB.forEach(v => { out['audio/w/' + slug(v.w) + '.mp3'] = v.w; });
ctx.LISTEN.forEach(q => { out['audio/s/' + slug(q.a) + '.mp3'] = q.a; });
console.log(JSON.stringify(out, null, 1));
