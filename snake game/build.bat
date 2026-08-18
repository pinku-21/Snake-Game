@echo off
echo Compiling Snake Game...
g++ -O2 -std=c++11 main.cpp -o snake_game.exe
if %ERRORLEVEL% EQU 0 (
    echo Compilation successful!
    echo Running snake_game.exe...
    snake_game.exe
) else (
    echo Compilation failed with error code %ERRORLEVEL%.
)
