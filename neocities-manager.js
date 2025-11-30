#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const https = require('https');

// Read API key from file
const API_KEY = fs.readFileSync(path.join(__dirname, 'neocities-apikey'), 'utf-8').trim();

/**
 * Create a multipart/form-data payload
 */
function createMultipartPayload(files) {
    const boundary = '----NeocitiesBoundary' + Date.now();
    const parts = [];

    for (const [filename, filepath] of Object.entries(files)) {
        const fileContent = fs.readFileSync(filepath);
        const contentType = getContentType(filename);

        parts.push(
            `--${boundary}\r\n`,
            `Content-Disposition: form-data; name="${filename}"; filename="${filename}"\r\n`,
            `Content-Type: ${contentType}\r\n\r\n`
        );
        parts.push(fileContent);
        parts.push('\r\n');
    }

    parts.push(`--${boundary}--\r\n`);

    return {
        boundary,
        buffer: Buffer.concat(parts.map(p => typeof p === 'string' ? Buffer.from(p) : p))
    };
}

/**
 * Create a form-data payload for delete operation
 */
function createDeletePayload(filenames) {
    const boundary = '----NeocitiesBoundary' + Date.now();
    const parts = [];

    filenames.forEach(filename => {
        parts.push(
            `--${boundary}\r\n`,
            `Content-Disposition: form-data; name="filenames[]"\r\n\r\n`,
            `${filename}\r\n`
        );
    });

    parts.push(`--${boundary}--\r\n`);

    return {
        boundary,
        buffer: Buffer.concat(parts.map(p => Buffer.from(p)))
    };
}

/**
 * Get content type based on file extension
 */
function getContentType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const types = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.txt': 'text/plain',
        '.pdf': 'application/pdf',
        '.zip': 'application/zip'
    };
    return types[ext] || 'application/octet-stream';
}

/**
 * Make an authenticated request to the Neocities API
 */
function makeRequest(method, endpoint, payload = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'neocities.org',
            path: endpoint,
            method: method,
            headers: {
                'Authorization': `Bearer ${API_KEY}`
            }
        };

        if (payload) {
            options.headers['Content-Type'] = `multipart/form-data; boundary=${payload.boundary}`;
            options.headers['Content-Length'] = payload.buffer.length;
        }

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    if (result.result === 'success') {
                        resolve(result);
                    } else {
                        reject(new Error(result.message || 'API request failed'));
                    }
                } catch (err) {
                    reject(new Error(`Failed to parse response: ${data}`));
                }
            });
        });

        req.on('error', (err) => {
            reject(err);
        });

        if (payload) {
            req.write(payload.buffer);
        }

        req.end();
    });
}

/**
 * List all files on the Neocities site
 */
async function listFiles(dirPath = '') {
    try {
        const endpoint = dirPath ? `/api/list?path=${encodeURIComponent(dirPath)}` : '/api/list';
        const result = await makeRequest('GET', endpoint);

        console.log('\n📂 Files on your Neocities site:\n');

        result.files.forEach(file => {
            const icon = file.is_directory ? '📁' : '📄';
            const size = file.is_directory ? '' : ` (${formatBytes(file.size)})`;
            const updated = new Date(file.updated_at).toLocaleString();
            console.log(`${icon} ${file.path}${size}`);
            console.log(`   Updated: ${updated}\n`);
        });

        return result.files;
    } catch (err) {
        console.error('❌ Error listing files:', err.message);
        throw err;
    }
}

/**
 * Upload a file to Neocities
 */
async function uploadFile(localPath, remotePath = null) {
    try {
        if (!fs.existsSync(localPath)) {
            throw new Error(`File not found: ${localPath}`);
        }

        // If remotePath is not specified, use the basename of localPath
        if (!remotePath) {
            remotePath = path.basename(localPath);
        }

        console.log(`📤 Uploading ${localPath} as ${remotePath}...`);

        const payload = createMultipartPayload({ [remotePath]: localPath });
        const result = await makeRequest('POST', '/api/upload', payload);

        console.log('✅ Upload successful!');
        return result;
    } catch (err) {
        console.error('❌ Error uploading file:', err.message);
        throw err;
    }
}

/**
 * Upload multiple files to Neocities
 */
async function uploadFiles(fileMap) {
    try {
        for (const [remotePath, localPath] of Object.entries(fileMap)) {
            if (!fs.existsSync(localPath)) {
                throw new Error(`File not found: ${localPath}`);
            }
            console.log(`📤 Adding ${localPath} as ${remotePath}...`);
        }

        console.log('⬆️  Uploading files...');

        const payload = createMultipartPayload(fileMap);
        const result = await makeRequest('POST', '/api/upload', payload);

        console.log('✅ All files uploaded successfully!');
        return result;
    } catch (err) {
        console.error('❌ Error uploading files:', err.message);
        throw err;
    }
}

/**
 * Delete files from Neocities
 */
async function deleteFiles(filenames) {
    try {
        console.log(`🗑️  Deleting ${filenames.length} file(s)...`);
        filenames.forEach(f => console.log(`   - ${f}`));

        const payload = createDeletePayload(filenames);
        const result = await makeRequest('POST', '/api/delete', payload);

        console.log('✅ Files deleted successfully!');
        return result;
    } catch (err) {
        console.error('❌ Error deleting files:', err.message);
        throw err;
    }
}

/**
 * Upload an entire directory to Neocities
 */
async function uploadDirectory(localDir, remoteDir = '') {
    try {
        if (!fs.existsSync(localDir)) {
            throw new Error(`Directory not found: ${localDir}`);
        }

        const files = getAllFiles(localDir);
        const fileMap = {};

        files.forEach(file => {
            const relativePath = path.relative(localDir, file);
            const remotePath = remoteDir
                ? path.join(remoteDir, relativePath).replace(/\\/g, '/')
                : relativePath.replace(/\\/g, '/');

            fileMap[remotePath] = file;
        });

        console.log(`📁 Uploading directory: ${localDir}`);
        console.log(`📊 Found ${Object.keys(fileMap).length} files`);

        // Upload in batches to avoid overloading the API
        const entries = Object.entries(fileMap);
        const batchSize = 10;

        for (let i = 0; i < entries.length; i += batchSize) {
            const batch = entries.slice(i, i + batchSize);
            const batchMap = Object.fromEntries(batch);

            console.log(`\n📦 Uploading batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(entries.length / batchSize)}...`);
            await uploadFiles(batchMap);

            // Wait a bit between batches to avoid rate limiting
            if (i + batchSize < entries.length) {
                console.log('⏳ Waiting before next batch...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }

        console.log('\n✅ Directory uploaded successfully!');
    } catch (err) {
        console.error('❌ Error uploading directory:', err.message);
        throw err;
    }
}

/**
 * Get all files in a directory recursively
 */
function getAllFiles(dirPath, arrayOfFiles = []) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
        const filePath = path.join(dirPath, file);

        if (fs.statSync(filePath).isDirectory()) {
            arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
        } else {
            arrayOfFiles.push(filePath);
        }
    });

    return arrayOfFiles;
}

/**
 * Format bytes to human-readable size
 */
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Command-line interface
async function main() {
    const args = process.argv.slice(2);
    const command = args[0];

    try {
        switch (command) {
            case 'list':
                await listFiles(args[1]);
                break;

            case 'upload':
                if (args.length < 2) {
                    console.error('Usage: node neocities-manager.js upload <local-file> [remote-name]');
                    process.exit(1);
                }
                await uploadFile(args[1], args[2]);
                break;

            case 'upload-dir':
                if (args.length < 2) {
                    console.error('Usage: node neocities-manager.js upload-dir <local-directory> [remote-directory]');
                    process.exit(1);
                }
                await uploadDirectory(args[1], args[2]);
                break;

            case 'delete':
                if (args.length < 2) {
                    console.error('Usage: node neocities-manager.js delete <file1> [file2] [file3] ...');
                    process.exit(1);
                }
                await deleteFiles(args.slice(1));
                break;

            case 'help':
            default:
                console.log(`
🌐 Neocities Manager

Usage:
  node neocities-manager.js <command> [options]

Commands:
  list [path]                      List all files on your Neocities site
  upload <file> [remote-name]      Upload a single file
  upload-dir <dir> [remote-dir]    Upload entire directory
  delete <file1> [file2] ...       Delete one or more files
  help                            Show this help message

Examples:
  node neocities-manager.js list
  node neocities-manager.js upload index.html
  node neocities-manager.js upload style.css css/style.css
  node neocities-manager.js upload-dir ./website
  node neocities-manager.js delete old-page.html old-style.css
        `);
                break;
        }
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

// Export functions for use as a module
module.exports = {
    listFiles,
    uploadFile,
    uploadFiles,
    uploadDirectory,
    deleteFiles
};

// Run CLI if called directly
if (require.main === module) {
    main();
}
