@echo off
rem Seret ruang_ilmu_science_seed.zip ke file ini.
where py >nul 2>nul
if %errorlevel%==0 (py -3 "%~dp0convert_sains.py" "%~1") else (python "%~dp0convert_sains.py" "%~1")
echo.
pause
