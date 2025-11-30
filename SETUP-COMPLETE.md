# Neocities API Setup Complete! 🎉

## What's Been Set Up

I've successfully set up a complete Neocities API management toolkit for your website. Here's what's available:

### Files Created

1. **neocities-manager.py** - Python script for managing your Neocities site
2. **neocities-manager.js** - Node.js alternative (no dependencies required)
3. **neocities.bat** - Windows batch file for easy command access
4. **neocities.ps1** - PowerShell script alternative
5. **test-page.html** - Beautiful example page to test uploads
6. **README.md** - Complete documentation
7. **test-api.js** - Simple test script for Node.js version

### Your API Key

Your API key is stored securely in `neocities-apikey`:
- ✅ API key is loaded and working
- ✅ Connection to Neocities API verified
- ✅ Successfully listed your current files

## Current Files on Your Site

From the API check, your Neocities site currently has:
- 📄 guestbook.html (2.88 KB)
- 📄 images.html (3.04 KB)
- 📄 index.html (3.71 KB)
- 📄 music.html (3.94 KB)
- 📄 robots.txt (1.30 KB)
- 📄 socials.html (3.03 KB)
- 📄 style.css (1.88 KB)

## How to Use

### Basic Commands

Navigate to `c:\source\neocities-manager` in PowerShell or Command Prompt, then:

**List files:**
```powershell
.\neocities.bat list
```

**Upload a file:**
```powershell
.\neocities.bat upload test-page.html
```

**Upload to a specific path:**
```powershell
.\neocities.bat upload test-page.html pages/test.html
```

**Delete a file:**
```powershell
.\neocities.bat delete test-page.html
```

**Upload entire directory:**
```powershell
.\neocities.bat upload-dir ./my-folder
```

## Try It Now!

Test the setup by uploading the example page:

```powershell
cd c:\source\neocities-manager
.\neocities.bat upload test-page.html
```

Then visit: `https://[your-username].neocities.org/test-page.html`

## Features

✅ **Upload Files** - Single files or entire directories  
✅ **List Files** - See what's currently on your site  
✅ **Delete Files** - Remove outdated content  
✅ **Batch Operations** - Upload multiple files at once  
✅ **Rate Limiting** - Automatic delays to respect API limits  
✅ **Progress Indicators** - See what's happening with emoji status  
✅ **Cross-Platform** - Works with Python or Node.js  

## Advanced Usage

### Workflow Examples

**Update your CSS:**
```powershell
.\neocities.bat upload style.css
```

**Upload all images:**
```powershell
.\neocities.bat upload-dir ./images images
```

**Backup before deleting:**
```powershell
# List files first to confirm
.\neocities.bat list

# Delete specific files
.\neocities.bat delete old-page.html deprecated.css
```

### Automation

You can create custom batch files for common tasks:

**update-site.bat:**
```batch
@echo off
echo Updating website...
.\neocities.bat upload index.html
.\neocities.bat upload style.css
.\neocities.bat upload-dir ./images images
echo Done!
```

## API Limits & Best Practices

According to Neocities:
- ⏱️ Limit recurring updates to **one per minute**
- 🚫 Don't spam the API with excessive requests
- ✅ The batch upload feature automatically handles rate limiting
- ✅ Large directories are uploaded in batches of 10 files

## Troubleshooting


### "Python not found"
The batch file uses the full path to Python. If you get errors, edit `neocities.bat` and update the Python path.

### "API request failed"
- Check that your API key is correct in `neocities-apikey`
- Verify you have permission to upload/delete files
- Make sure you're not hitting rate limits

## Next Steps

1. **Test the upload:**
   ```powershell
   .\neocities.bat upload test-page.html
   ```

2. **Visit your test page** at your Neocities URL

3. **Start managing your site** with the API!

4. **Automate your workflow** by creating custom scripts

## Support & Documentation

- **Neocities API Docs:** https://neocities.org/api
- **Your API Dashboard:** https://neocities.org/settings
- **README:** Check `README.md` for complete documentation

---

**Ready to go!** 🚀

All tools are set up and tested. Start with `.\neocities.bat list` to see your current files, then try uploading the test page!
