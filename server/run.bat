@echo off
setlocal
cd /d "%~dp0"

if not defined JAVA_EXE (
    if exist "..\temurin-17\jdk-17.0.21.1+2\bin\java.exe" (
        set "JAVA_EXE=..\temurin-17\jdk-17.0.21.1+2\bin\java.exe"
    ) else if exist "..\..\tools\temurin-17\jdk-17.0.21.1+2\bin\java.exe" (
        set "JAVA_EXE=..\..\tools\temurin-17\jdk-17.0.21.1+2\bin\java.exe"
    ) else if defined JAVA_HOME (
        set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
    ) else (
        set "JAVA_EXE=java"
    )
)

set "WIN_ARGS=libraries\net\minecraftforge\forge\1.20.1-47.4.0\win_args.txt"
if not exist "%WIN_ARGS%" (
    echo [ERROR] Forge 1.20.1-47.4.0 server libraries not found: %WIN_ARGS%
    echo Install Forge 1.20.1-47.4.0 server into this folder:
    echo   "%JAVA_EXE%" -jar forge-1.20.1-47.4.0-installer.jar --installServer
    pause
    exit /b 1
)

"%JAVA_EXE%" @user_jvm_args.txt "@%WIN_ARGS%" nogui %*
pause
