// Quick syntax validation script
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function validateFile(filePath) {
  try {
    require(filePath);
    console.log(`✅ ${path.relative(__dirname, filePath)}`);
    return true;
  } catch (error) {
    // Ignore module not found errors for now (missing dependencies)
    if (error.code === 'MODULE_NOT_FOUND') {
      console.log(`⚠️  ${path.relative(__dirname, filePath)} (dependency missing, may be normal)`);
      return true;
    }
    console.error(`❌ ${path.relative(__dirname, filePath)}`);
    console.error(`   Error: ${error.message}`);
    return false;
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  let allValid = true;

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!['node_modules', '.git', 'prisma'].includes(file)) {
        allValid = walkDir(filePath) && allValid;
      }
    } else if (file.endsWith('.js')) {
      allValid = validateFile(filePath) && allValid;
    }
  });

  return allValid;
}

console.log('\n🔍 Validating JavaScript syntax...\n');
const valid = walkDir(srcDir);

console.log('\n' + (valid ? '✅ All files are syntactically valid!' : '❌ Some files have errors'));
