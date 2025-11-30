const manager = require('./neocities-manager.js');

async function test() {
    console.log('🧪 Testing Neocities API...\n');

    try {
        // Test 1: List files
        console.log('Test 1: Listing files...');
        await manager.listFiles();

        console.log('\n✅ All tests passed!');
    } catch (err) {
        console.error('❌ Test failed:', err.message);
        process.exit(1);
    }
}

test();
