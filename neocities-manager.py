#!/usr/bin/env python3
"""
Neocities API Manager - Upload, list, and delete files on your Neocities site
(Dependency-free version using urllib)
"""

import os
import sys
import json
import mimetypes
import urllib.request
import urllib.error
import urllib.parse
import uuid
from pathlib import Path

# Read API key from file
SCRIPT_DIR = Path(__file__).parent
API_KEY_FILE = SCRIPT_DIR / 'neocities-apikey'

try:
    with open(API_KEY_FILE, 'r') as f:
        API_KEY = f.read().strip()
except FileNotFoundError:
    print(f"❌ Error: API key file not found at {API_KEY_FILE}")
    sys.exit(1)

API_BASE = 'https://neocities.org/api'

def make_request(endpoint, data=None, headers=None, method=None):
    if headers is None:
        headers = {}
    
    headers['Authorization'] = f'Bearer {API_KEY}'
    
    if data is not None and not isinstance(data, bytes):
        data = urllib.parse.urlencode(data).encode('utf-8')
    
    req = urllib.request.Request(endpoint, data=data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            return json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        try:
            error_json = json.loads(error_body)
            raise Exception(error_json.get('message', f'HTTP Error {e.code}'))
        except json.JSONDecodeError:
            raise Exception(f'HTTP Error {e.code}: {e.reason}')
    except Exception as e:
        raise Exception(f'Request failed: {str(e)}')

def list_files(dir_path=''):
    """List all files on the Neocities site"""
    endpoint = f'{API_BASE}/list'
    if dir_path:
        endpoint += f'?path={urllib.parse.quote(dir_path)}'
    
    result = make_request(endpoint)
    
    if result['result'] != 'success':
        raise Exception(result.get('message', 'API request failed'))
    
    print('\n📂 Files on your Neocities site:\n')
    
    for file in result['files']:
        icon = '📁' if file['is_directory'] else '📄'
        size = f" ({format_bytes(file['size'])})" if not file['is_directory'] else ''
        updated = file['updated_at']
        print(f"{icon} {file['path']}{size}")
        print(f"   Updated: {updated}\n")
    
    return result['files']

def upload_files_multipart(file_map):
    """Upload multiple files using multipart/form-data"""
    boundary = uuid.uuid4().hex
    body = b''
    
    for remote_path, local_path in file_map.items():
        local_path = Path(local_path)
        if not local_path.exists():
            raise Exception(f'File not found: {local_path}')
            
        mime_type = mimetypes.guess_type(local_path)[0] or 'application/octet-stream'
        
        print(f'📤 Adding {local_path} as {remote_path}...')
        
        body += f'--{boundary}\r\n'.encode('utf-8')
        body += f'Content-Disposition: form-data; name="{remote_path}"; filename="{local_path.name}"\r\n'.encode('utf-8')
        body += f'Content-Type: {mime_type}\r\n\r\n'.encode('utf-8')
        
        with open(local_path, 'rb') as f:
            body += f.read()
            
        body += b'\r\n'
        
    body += f'--{boundary}--\r\n'.encode('utf-8')
    
    headers = {
        'Content-Type': f'multipart/form-data; boundary={boundary}',
        'Content-Length': str(len(body))
    }
    
    print('⬆️  Uploading files...')
    result = make_request(f'{API_BASE}/upload', data=body, headers=headers)
    
    if result['result'] != 'success':
        raise Exception(result.get('message', 'Upload failed'))
    
    print('✅ All files uploaded successfully!')
    return result

def upload_file(local_path, remote_path=None):
    """Upload a single file to Neocities"""
    local_path = Path(local_path)
    if remote_path is None:
        remote_path = local_path.name
    
    return upload_files_multipart({remote_path: str(local_path)})

def upload_files(file_map):
    """Wrapper for upload_files_multipart to match original interface"""
    return upload_files_multipart(file_map)

def delete_files(filenames):
    """Delete files from Neocities"""
    print(f"🗑️  Deleting {len(filenames)} file(s)...")
    for filename in filenames:
        print(f"   - {filename}")
    
    # For delete, we can use standard form data or multipart. 
    # Neocities API expects 'filenames[]' array.
    # Using urllib.parse.urlencode handles arrays with '[]' suffix if we format it right?
    # Actually, standard urlencode doesn't handle list values as 'key[]' automatically in the way PHP/Rails expects sometimes.
    # Let's use multipart for delete too, it's safer.
    
    boundary = uuid.uuid4().hex
    body = b''
    
    for filename in filenames:
        body += f'--{boundary}\r\n'.encode('utf-8')
        body += f'Content-Disposition: form-data; name="filenames[]"\r\n\r\n'.encode('utf-8')
        body += f'{filename}\r\n'.encode('utf-8')
        
    body += f'--{boundary}--\r\n'.encode('utf-8')
    
    headers = {
        'Content-Type': f'multipart/form-data; boundary={boundary}',
        'Content-Length': str(len(body))
    }
    
    result = make_request(f'{API_BASE}/delete', data=body, headers=headers)
    
    if result['result'] != 'success':
        raise Exception(result.get('message', 'Delete failed'))
    
    print('✅ Files deleted successfully!')
    return result

def upload_directory(local_dir, remote_dir=''):
    """Upload an entire directory to Neocities"""
    local_dir = Path(local_dir)
    
    if not local_dir.exists():
        raise Exception(f'Directory not found: {local_dir}')
    
    # Get all files recursively
    all_files = []
    for root, dirs, files in os.walk(local_dir):
        for file in files:
            all_files.append(Path(root) / file)
    
    # Create file map
    file_map = {}
    for file_path in all_files:
        relative_path = file_path.relative_to(local_dir)
        remote_path = str(relative_path).replace('\\', '/')
        if remote_dir:
            remote_path = f"{remote_dir}/{remote_path}"
        file_map[remote_path] = str(file_path)
    
    print(f'📁 Uploading directory: {local_dir}')
    print(f'📊 Found {len(file_map)} files')
    
    # Upload in batches to avoid overloading the API
    batch_size = 5 # Reduced batch size for safety with large bodies
    items = list(file_map.items())
    
    if not items:
        print("⚠️ No files found to upload.")
        return

    for i in range(0, len(items), batch_size):
        batch = dict(items[i:i+batch_size])
        batch_num = i // batch_size + 1
        total_batches = (len(items) + batch_size - 1) // batch_size
        
        print(f'\n📦 Uploading batch {batch_num}/{total_batches}...')
        upload_files(batch)
        
        # Wait a bit between batches to avoid rate limiting
        if i + batch_size < len(items):
            print('⏳ Waiting before next batch...')
            import time
            time.sleep(2)
    
    print('\n✅ Directory uploaded successfully!')

def format_bytes(bytes_num):
    """Format bytes to human-readable size"""
    if bytes_num == 0:
        return '0 Bytes'
    
    sizes = ['Bytes', 'KB', 'MB', 'GB']
    k = 1024
    i = 0
    size = bytes_num
    
    while size >= k and i < len(sizes) - 1:
        size /= k
        i += 1
    
    return f'{size:.2f} {sizes[i]}'

def main():
    """Command-line interface"""
    if len(sys.argv) < 2:
        print_help()
        return
    
    command = sys.argv[1]
    
    try:
        if command == 'list':
            path = sys.argv[2] if len(sys.argv) > 2 else ''
            list_files(path)
        
        elif command == 'upload':
            if len(sys.argv) < 3:
                print('Usage: python neocities-manager.py upload <local-file> [remote-name]')
                sys.exit(1)
            local_file = sys.argv[2]
            remote_name = sys.argv[3] if len(sys.argv) > 3 else None
            upload_file(local_file, remote_name)
        
        elif command == 'upload-dir':
            if len(sys.argv) < 3:
                print('Usage: python neocities-manager.py upload-dir <local-directory> [remote-directory]')
                sys.exit(1)
            local_dir = sys.argv[2]
            remote_dir = sys.argv[3] if len(sys.argv) > 3 else ''
            upload_directory(local_dir, remote_dir)
        
        elif command == 'delete':
            if len(sys.argv) < 3:
                print('Usage: python neocities-manager.py delete <file1> [file2] [file3] ...')
                sys.exit(1)
            files_to_delete = sys.argv[2:]
            delete_files(files_to_delete)
        
        elif command == 'help':
            print_help()
        
        else:
            print(f'Unknown command: {command}')
            print_help()
    
    except Exception as e:
        print(f'❌ Error: {e}')
        sys.exit(1)

def print_help():
    """Print help message"""
    print("""
🌐 Neocities Manager (urllib version)

Usage:
  python neocities-manager.py <command> [options]

Commands:
  list [path]                      List all files on your Neocities site
  upload <file> [remote-name]      Upload a single file
  upload-dir <dir> [remote-dir]    Upload entire directory
  delete <file1> [file2] ...       Delete one or more files
  help                            Show this help message
    """)

if __name__ == '__main__':
    main()
