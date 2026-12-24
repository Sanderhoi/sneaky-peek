@echo off
setlocal
rem Zet Sneaky Peek op je Samsung-tv met Tizen Studio. Lees eerst docs\installeren-tizen-studio.md.
set "TIZEN=C:\tizen-studio"
if not exist "%TIZEN%\tools\ide\bin\tizen.bat" set /p "TIZEN=Map van Tizen Studio (bijv. D:\tizen-studio): "
if not exist "%TIZEN%\tools\ide\bin\tizen.bat" (echo Tizen Studio niet gevonden in "%TIZEN%". & pause & exit /b 1)
set "TV="
set /p "TV=IP-adres van je tv: "
if not defined TV (echo Geen IP-adres ingevuld. & pause & exit /b 1)
set "PROFIEL="
set /p "PROFIEL=Naam van je certificaatprofiel: "
if not defined PROFIEL (echo Geen profielnaam ingevuld. & pause & exit /b 1)
cd /d "%~dp0"
if exist uit rmdir /s /q uit
mkdir uit
echo.
echo 1/3 Verbinden met de tv...
"%TIZEN%\tools\sdb.exe" connect %TV%
"%TIZEN%\tools\sdb.exe" devices
echo 2/3 App inpakken en ondertekenen...
call "%TIZEN%\tools\ide\bin\tizen.bat" package -t wgt -s "%PROFIEL%" -o "%~dp0uit" -- "%~dp0app"
for %%F in ("uit\*.wgt") do if /i not "%%~nxF"=="SneakyPeek.wgt" ren "%%F" SneakyPeek.wgt
if not exist "uit\SneakyPeek.wgt" (echo Inpakken is mislukt. Klopt de naam van je certificaatprofiel? & pause & exit /b 1)
echo 3/3 Installeren en starten...
call "%TIZEN%\tools\ide\bin\tizen.bat" install -n SneakyPeek.wgt -s %TV%:26101 -- "%~dp0uit"
call "%TIZEN%\tools\ide\bin\tizen.bat" run -p SneakyPeek.SneakyPeek -s %TV%:26101
pause
