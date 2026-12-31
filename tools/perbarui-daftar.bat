@echo off
rem Jalankan setelah mengubah data tafsir, Quran, hadits, atau kisah.
where py >nul 2>nul
if %errorlevel%==0 (py -3 "%~dp0build_manifest.py") else (python "%~dp0build_manifest.py")
echo.
pause
