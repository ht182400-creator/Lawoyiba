@echo off
cd /d "%~dp0"
node tide-server.mjs --open
if errorlevel 1 pause

