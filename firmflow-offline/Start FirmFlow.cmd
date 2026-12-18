@echo off
node "%~dp0server.cjs" --open
if errorlevel 1 pause
