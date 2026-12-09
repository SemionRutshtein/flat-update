#!/bin/sh
# Builds out/index.html and the plans. Needs three and esbuild: NM=/path/to/node_modules ./build.sh
cd "$(dirname "$0")" && : "${NM:?set NM=path to node_modules}"
T=$(mktemp -d)
NODE_PATH="$NM" "$NM/.bin/esbuild" main.js --bundle --minify --charset=utf8 --loader:.jpg=dataurl --outfile="$T/app.js" --log-level=warning || exit 1
cat > "$T/gen.mjs" <<JS
import fs from 'fs'; import * as D from '$PWD/data.js'; import { planSVG } from '$PWD/svg.js';
const O='$PWD/../'; const js=fs.readFileSync('$T/app.js','utf8').replace(/<\/script/g,'<\\\\/script');
fs.writeFileSync(O+'index.html',fs.readFileSync('template.html','utf8').replace('/*APP*/',()=>js));
import { setLang } from '$PWD/i18n.js';
for(const L of ['en','ru']){setLang(L);for(const [n,m] of [['current','now'],['new','new'],['party','party']]){const i=D.layout(m);fs.writeFileSync(O+'plan_'+n+(L==='ru'?'.ru':'')+'.svg',planSVG(i,m));}}
for(const [n,m] of [['current','now'],['new','new']])fs.writeFileSync(O+'layout_'+n+'.json',JSON.stringify({units:'cm',north:'up (-y)',rooms:D.ROOMS,walls:D.WALLS,items:D.layout(m)},null,1));
for(const m of ['now','new','party'])console.log(m,JSON.stringify(D.checks(D.layout(m),m).map(c=>c.t+' '+(c.v??JSON.stringify(c.txt)))));
JS
echo '{"type":"module"}' > package.json
node "$T/gen.mjs"
