// CI only: tell GitHub Actions to hide every source address and name in this job's later log lines.
// (The repository is public, so its Actions logs are public too.)
import { loadSourceConfig, secretStrings } from '../lib/source-config.mjs';

for (const v of secretStrings(loadSourceConfig())) console.log(`::add-mask::${v}`);
console.log('source addresses masked');
