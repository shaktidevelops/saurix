@echo off
title Saurix - Local Drive Check (No Deploy)
cd /d "E:\Shakti\GitHub\saurix"
echo.
echo ==================================================
echo   Saurix - Local Catalog Check (No Website Deploy)
echo ==================================================
echo.
call npm run sync:local
echo.
if exist "sync-report.txt" (
  echo Opening sync-report.txt...
  start "" notepad.exe "E:\Shakti\GitHub\saurix\sync-report.txt"
)
echo.
pause
