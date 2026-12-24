import {loadCurrent,loadBaseline,validateCatalog,verifyFiles,records} from './video-registry.mjs';
const at=process.argv.indexOf('--baseline');
const catalog=validateCatalog(await loadCurrent(),await loadBaseline(at>=0?process.argv[at+1]:'HEAD'));
await verifyFiles(catalog);
console.log(`Video IDs valid: ${records(catalog).length} records; number history and media checked`);
