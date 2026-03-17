import swc from '@swc/core';
import fs from 'node:fs';
import path from 'node:path';

const HEX_COLOR_REGEX = /#[0-9A-Fa-f]{6}/;

async function validateComponent(filePath) {
  const code = fs.readFileSync(filePath, 'utf-8');
  const filename = path.basename(filePath);
  try {
    const ast = await swc.parse(code, { syntax: 'typescript', tsx: true });
    let hasInterface = false;
    const tailwindIssues = [];

    const walk = (node) => {
      if (!node) return;
      if (node.type === 'TsInterfaceDeclaration' && node.id.value.endsWith('Props')) hasInterface = true;
      if (node.type === 'JSXAttribute' && node.name.name === 'className') {
        if (node.value?.value && HEX_COLOR_REGEX.test(node.value.value)) tailwindIssues.push(node.value.value);
      }
      for (const key in node) {
        if (node[key] && typeof node[key] === 'object') walk(node[key]);
      }
    };
    walk(ast);

    console.log(`--- Validation: ${filename} ---`);
    if (hasInterface) console.log('✅ Props interface found.');
    else console.error("❌ MISSING: Props interface (must end in 'Props').");
    if (tailwindIssues.length === 0) console.log('✅ No hardcoded hex in className.');
    else {
      console.error(`❌ Hardcoded hex: ${tailwindIssues.length}`);
      tailwindIssues.forEach((hex) => console.error(`   - ${hex}`));
    }
    if (hasInterface && tailwindIssues.length === 0) {
      console.log('✨ VALID.\n');
      process.exit(0);
    }
    process.exit(1);
  } catch (err) {
    console.error('❌ Parse error:', err.message);
    process.exit(1);
  }
}

const target = process.argv[2];
if (!target) {
  console.error('Usage: npm run validate -- <path/to/component.tsx>');
  process.exit(1);
}
validateComponent(target);
