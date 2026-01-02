// Configuration checker for production deployment
require('dotenv').config();

console.log('🔍 Checking Production Configuration...\n');

const config = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV,
  CACHE_TTL: process.env.CACHE_TTL || 300,
  DEMO_MODE: process.env.DEMO_MODE
};

console.log('Current Configuration:');
console.log('━'.repeat(50));
Object.entries(config).forEach(([key, value]) => {
  console.log(`${key.padEnd(15)} : ${value}`);
});
console.log('━'.repeat(50));

console.log('\n✅ Production Checklist:\n');

const checks = [
  {
    name: 'NODE_ENV is production',
    pass: config.NODE_ENV === 'production',
    fix: 'Set NODE_ENV=production in environment variables'
  },
  {
    name: 'DEMO_MODE is false',
    pass: config.DEMO_MODE === 'false',
    fix: 'Set DEMO_MODE=false for real-time data'
  },
  {
    name: 'CACHE_TTL is set',
    pass: !!config.CACHE_TTL,
    fix: 'Set CACHE_TTL=300 (or higher) for caching'
  },
  {
    name: 'PORT is configured',
    pass: !!config.PORT,
    fix: 'Set PORT=3000 (or Railway auto-assigns)'
  }
];

let allPassed = true;

checks.forEach((check, i) => {
  const status = check.pass ? '✅' : '❌';
  console.log(`${i + 1}. ${status} ${check.name}`);
  if (!check.pass) {
    console.log(`   Fix: ${check.fix}`);
    allPassed = false;
  }
});

console.log('\n' + '━'.repeat(50));

if (allPassed) {
  console.log('\n🎉 Configuration looks good for production!');
  console.log('\nNext steps:');
  console.log('1. Deploy to Railway');
  console.log('2. Update frontend/config.js with Railway URL');
  console.log('3. Deploy frontend to Vercel');
  console.log('\nSee DEPLOYMENT.md for detailed instructions.\n');
} else {
  console.log('\n⚠️  Please fix the issues above before deploying to production.\n');
  process.exit(1);
}
