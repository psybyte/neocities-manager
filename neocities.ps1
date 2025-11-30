# Neocities Manager - PowerShell wrapper
$pythonPath = "C:\Users\didac\AppData\Local\Programs\Python\Python312\python.exe"
$scriptPath = Join-Path $PSScriptRoot "neocities-manager.py"

& $pythonPath $scriptPath $args
