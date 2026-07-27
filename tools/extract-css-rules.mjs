import fs from 'node:fs';

const term = (process.argv[2] || '').toLocaleLowerCase();
const files = [
  'qa/reference/site-style.css',
  'qa/reference/site-responsive.css',
  'qa/reference/site-custom.css',
];

for (const file of files) {
  const css = fs.readFileSync(file, 'utf8');
  const rules = css
    .replaceAll('}', '}\n')
    .split('\n')
    .filter((rule) => rule.toLocaleLowerCase().includes(term));
  if (rules.length) {
    console.log(`\n${file}`);
    for (const rule of rules) console.log(rule.trim());
  }
}
