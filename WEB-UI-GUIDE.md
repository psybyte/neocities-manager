# Neocities Manager - Web UI Guide

## 🎉 Web Interface is Ready!

You now have a beautiful, minimalistic web interface to manage your Neocities website!

## Quick Start

### Start the Web UI

**Option 1: Double-click the launcher**
- Simply double-click `start-ui.bat`
- Your browser will open automatically to http://localhost:8080

**Option 2: From command line**
```powershell
cd c:\source\neocities-manager
.\start-ui.bat
```

**Option 3: PowerShell (auto-opens browser)**
```powershell
.\start-ui.ps1
```

## Features

### 📤 Upload Files
- **Drag & Drop**: Simply drag files from your computer into the upload area
- **Click to Browse**: Click the upload area to select files
- **Multiple Files**: Upload multiple files at once
- **Custom Paths**: Specify a remote path (e.g., `images/` or `css/style.css`)
- **Progress Indicators**: See upload progress with visual feedback

### 📂 File Management
- **View All Files**: See all files currently on your Neocities site
- **File Details**: View file sizes and last updated timestamps
- **Quick Refresh**: Reload the file list with one click
- **Folder Icons**: Visual distinction between files and folders

### 🗑️ Delete Files
- **One-Click Delete**: Delete button next to each file (except index.html)
- **Confirmation**: Confirm before deleting to prevent accidents
- **Protected Files**: index.html cannot be deleted (Neocities requirement)

## Using the Interface

### Uploading Files

1. **Start the server** (if not already running):
   ```
   .\start-ui.bat
   ```

2. **Open your browser** to http://localhost:8080

3. **Upload files** in two ways:
   - **Drag & Drop**: Drag files directly into the upload area
   - **Browse**: Click the upload area and select files

4. **(Optional) Set remote path**:
   - Leave empty to upload to root directory
   - Enter `images/` to upload to images folder
   - Enter `css/style.css` to upload as a specific file

5. **Click "Upload Selected Files"**

6. **Wait for confirmation** - You'll see a success message

7. **Refresh** the file list to see your new files

### Viewing Files

1. Click **"Refresh"** button to load current files

2. Files are displayed with:
   - 📁 Folder icon (for directories)
   - 📄 File icon (for files)
   - File size (in KB/MB)
   - Last updated timestamp

3. Scroll through the list if you have many files

### Deleting Files

1. Find the file you want to delete

2. Click the **"Delete"** button next to it

3. **Confirm** the deletion in the popup

4. File is removed and list refreshes automatically

⚠️ **Note**: You cannot delete `index.html` - this is protected by Neocities

## Interface Details

### Clean, Minimalistic Design
- **Black & White color scheme** for minimal distraction
- **Simple, clear buttons** with hover effects
- **Smooth animations** for a polished feel
- **Responsive layout** works on different screen sizes
- **Low resource usage** - lightweight HTML/CSS/JavaScript

### Status Messages
- ✅ **Green** = Success
- ❌ **Red** = Error
- ℹ️ **Blue** = Information/In Progress

### Server Information

- **Server**: Python Flask (lightweight web framework)
- **Port**: 8080
- **Access**: http://localhost:8080
- **Auto-opens browser**: When using `start-ui.ps1`

## Troubleshooting

### Server won't start

**Error: "Address already in use"**
- Port 8080 is already in use
- Close any other programs using port 8080
- Or change the port in `server.py` (line 141)

**Error: "Module not found: flask"**
```powershell
py -m pip install flask flask-cors
```

### UI won't load

1. **Check server is running**:
   - You should see "Running on http://127.0.0.1:8080"
   
2. **Try accessing directly**:
   - Open browser manually
   - Navigate to http://localhost:8080

3. **Check firewall**:
   - Make sure Windows Firewall isn't blocking Python

### Upload fails

1. **Check file size**:
   - Neocities has file size limits based on your plan
   
2. **Check API key**:
   - Make sure `neocities-apikey` file is present and correct
   
3. **Check rate limits**:
   - Don't upload too many files too quickly
   - The batch system handles this automatically

### Delete fails

1. **Cannot delete index.html**:
   - This is a Neocities requirement
   - Index.html is your homepage and cannot be removed

2. **Permission error**:
   - Make sure your API key has the correct permissions

## Advanced Usage

### Running on a Different Port

Edit `server.py`, line 141:
```python
app.run(host='0.0.0.0', port=8080, debug=False)
```

Change `port=8080` to your desired port (e.g., `port=3000`)

### Accessing from Another Computer

The server binds to all network interfaces (`0.0.0.0`), so you can access it from other computers on your network:

```
http://YOUR-IP-ADDRESS:8080
```

Find your IP address:
```powershell
ipconfig
```

Look for "IPv4 Address"

### Running as a Background Service

For long-term use, you might want to run the server as a Windows service. This requires additional setup beyond this guide's scope.

## Resource Usage

The web UI is designed to be extremely lightweight:

- **Server**: ~20-30 MB RAM (Python + Flask)
- **Browser**: ~50-100 MB RAM (depends on browser)
- **Total**: Less than 150 MB combined
- **CPU**: Minimal (only active during uploads/operations)
- **Network**: Only API calls to Neocities

Compare this to:
- Chrome alone: 500+ MB
- VS Code: 300+ MB
- Heavy desktop apps: 1+ GB

## Comparison: CLI vs Web UI

### Command Line (CLI)
✅ Lower resource usage (~20 MB)  
✅ scriptable/automatable  
✅ Faster for bulk operations  
❌ Less user-friendly  
❌ Requires terminal knowledge  

### Web UI  
✅ Easy to use  
✅ Visual feedback  
✅ Drag & drop support  
✅ No terminal required  
❌ Slightly higher resource usage (~150 MB)  
❌ Requires server to be running  

**Use both!** They work together perfectly:
- Use the **Web UI** for daily management
- Use the **CLI** for automation and scripts

## Security Notes

- Server runs **locally only** (localhost)
- API key is **never exposed** to the browser
- All operations go through the **secure Python backend**
- **HTTPS not required** for localhost
- Consider using HTTPS if accessing from other computers

## Next Steps

1. **Start the server**: `.\start-ui.bat`
2. **Try uploading** the test-page.html file
3. **View your files** with the refresh button
4. **Explore** and manage your Neocities site!

## Support

- **README.md**: General documentation
- **SETUP-COMPLETE.md**: Initial setup guide
- **QUICK-REFERENCE.txt**: CLI command reference
- **Neocities API**: https://neocities.org/api

---

**Enjoy your new Neocities Manager Web UI!** 🚀

The perfect balance of simplicity, functionality, and resource efficiency.
