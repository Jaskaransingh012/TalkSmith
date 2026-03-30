import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const servicesDir = path.join(__dirname, 'services');

function convertFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace require statements
  content = content.replace(/const\s+({[^}]+})\s*=\s*require\((["'])([^"']+)\2\);/g, (match, destruct, quote, module) => {
    let importPath = module;
    if (importPath.startsWith('./') || importPath.startsWith('../')) {
      if (!importPath.endsWith('.js')) {
        importPath += '.js';
      }
    }
    return `import ${destruct} from ${quote}${importPath}${quote};`;
  });

  // Replace module.exports
  content = content.replace(/module\.exports\s*=\s*({[^}]+});/g, (match, exports) => {
    return `export ${exports};`;
  });

  fs.writeFileSync(filePath, content);
}

const files = fs.readdirSync(servicesDir).filter(f => f.endsWith('.js'));

files.forEach(file => {
  const filePath = path.join(servicesDir, file);
  console.log(`Converting ${file}`);
  convertFile(filePath);
});

console.log('Conversion complete');