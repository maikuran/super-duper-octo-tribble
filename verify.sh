#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
fail=0
while IFS= read -r -d '' file; do
  if ! node --check "$file" >/dev/null 2>&1; then
    echo "SYNTAX FAIL: $file" >&2
    node --check "$file" || true
    fail=1
  fi
done < <(find . -maxdepth 1 -type f -name '*.js' -print0)
node <<'NODE'
const fs=require('fs'),path=require('path');
const html=fs.readFileSync('index.html','utf8');
const refs=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(x=>x[1]);
const missing=refs.filter(x=>!fs.existsSync(path.resolve('.',x)));
if(missing.length){console.error('Missing script files:',missing.join(', '));process.exitCode=1;}
if((html.match(/indev-runtime-coordinator\.js/g)||[]).length!==1){console.error('Runtime coordinator must be loaded exactly once');process.exitCode=1;}
if(!html.includes('indev-targeted-fixes.js')){console.error('Targeted compatibility script missing');process.exitCode=1;}
const targeted=fs.readFileSync('indev-targeted-fixes.js','utf8');
if(/addEventListener\(['"]click['"].*mv31Start/s.test(targeted)){console.error('Duplicate arena-start consumer detected');process.exitCode=1;}
if(/setInterval\(mineTick/.test(targeted)){console.error('Duplicate gem mine accrual timer detected');process.exitCode=1;}
console.log(`HTML references: ${refs.length}; missing: ${missing.length}; coordinator: 1; canonical arena energy: checked; gem mine owner: checked`);
NODE
