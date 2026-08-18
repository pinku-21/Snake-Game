#include <iostream>
#include <conio.h>
#include <windows.h>
#include <cstdlib>
#include <ctime>
#include <iomanip>
#include <cctype>

using namespace std;

// Game Board Dimensions
const int WIDTH = 25;
const int HEIGHT = 20;
const int MAX_TAIL = (WIDTH - 2) * (HEIGHT - 2);

// Console Color Definitions
const int COLOR_DEFAULT = 7;
const int COLOR_BORDER  = 11; // Bright Cyan
const int COLOR_HEAD    = 10; // Bright Green
const int COLOR_BODY    = 2;  // Green
const int COLOR_FRUIT   = 12; // Bright Red
const int COLOR_TEXT    = 14; // Yellow
const int COLOR_SCORE   = 15; // Bright White

// Directions
enum Direction { STOP = 0, LEFT, RIGHT, UP, DOWN };

// Game State Variables
bool gameOver;
bool gameWin;
bool isPaused;
int x, y;            // Head coordinates
int fruitX, fruitY;  // Fruit coordinates
int score;
int highScore = 0;
int nTail;           // Tail length
int tailX[500];      // Array for Tail X coordinates (Demonstrating Arrays)
int tailY[500];      // Array for Tail Y coordinates (Demonstrating Arrays)
Direction dir;
int sleepDelay = 80; // Default difficulty speed (ms)
int difficultyChoice = 2; // 1: Easy, 2: Medium, 3: Hard

// Helper functions for Console Manipulation
void HideCursor() {
    HANDLE consoleHandle = GetStdHandle(STD_OUTPUT_HANDLE);
    CONSOLE_CURSOR_INFO info;
    info.dwSize = 100;
    info.bVisible = FALSE;
    SetConsoleCursorInfo(consoleHandle, &info);
}

void SetColor(int color) {
    HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);
    SetConsoleTextAttribute(hConsole, color);
}

void ResetCursorPosition() {
    HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);
    COORD coord = { 0, 0 };
    SetConsoleCursorPosition(hConsole, coord);
}

// Spawns fruit in a valid empty spot on the board
void SpawnFruit() {
    bool validSpot = false;
    while (!validSpot) {
        fruitX = rand() % (WIDTH - 2) + 1;
        fruitY = rand() % (HEIGHT - 2) + 1;

        validSpot = true;
        // Ensure fruit doesn't spawn on snake head
        if (fruitX == x && fruitY == y) {
            validSpot = false;
            continue;
        }
        // Ensure fruit doesn't spawn on snake tail (Loop over tail array)
        for (int i = 0; i < nTail; i++) {
            if (tailX[i] == fruitX && tailY[i] == fruitY) {
                validSpot = false;
                break;
            }
        }
    }
}

// Initialize / Reset Game Variables
void Setup() {
    gameOver = false;
    gameWin = false;
    isPaused = false;
    dir = STOP;
    
    // Position snake in center
    x = WIDTH / 2;
    y = HEIGHT / 2;
    nTail = 2; // Initial tail length

    // Initialize tail array positions behind snake
    tailX[0] = x;
    tailY[0] = y + 1;
    tailX[1] = x;
    tailY[1] = y + 2;

    score = 0;
    SpawnFruit();
}

// Set Game Difficulty
void SelectDifficulty() {
    system("cls");
    SetColor(COLOR_TEXT);
    cout << "========================================" << endl;
    cout << "          SELECT DIFFICULTY             " << endl;
    cout << "========================================" << endl;
    SetColor(COLOR_DEFAULT);
    cout << " 1. Easy   (Slower Speed)" << endl;
    cout << " 2. Medium (Standard Speed)" << endl;
    cout << " 3. Hard   (Fast Speed)" << endl;
    cout << "----------------------------------------" << endl;
    cout << "Enter choice (1-3): ";
    
    char choice = _getch();
    if (choice == '1') {
        difficultyChoice = 1;
        sleepDelay = 130;
    } else if (choice == '3') {
        difficultyChoice = 3;
        sleepDelay = 45;
    } else {
        difficultyChoice = 2;
        sleepDelay = 80;
    }
}

// Display Main Start Menu
void ShowMenu() {
    system("cls");
    HideCursor();
    SetColor(COLOR_TEXT);
    cout << "========================================" << endl;
    cout << "         CLASSIC C++ SNAKE GAME         " << endl;
    cout << "========================================" << endl;
    SetColor(COLOR_DEFAULT);
    cout << " 1. Start Game" << endl;
    cout << " 2. Select Difficulty (Current: ";
    if (difficultyChoice == 1) cout << "Easy";
    else if (difficultyChoice == 2) cout << "Medium";
    else cout << "Hard";
    cout << ")" << endl;
    cout << " 3. How to Play / Controls" << endl;
    cout << " 4. Exit" << endl;
    cout << "----------------------------------------" << endl;
    cout << "Press Key (1-4) to Continue..." << endl;

    while (true) {
        char key = _getch();
        if (key == '1') {
            break;
        } else if (key == '2') {
            SelectDifficulty();
            ShowMenu();
            break;
        } else if (key == '3') {
            system("cls");
            SetColor(COLOR_TEXT);
            cout << "========================================" << endl;
            cout << "            HOW TO PLAY                 " << endl;
            cout << "========================================" << endl;
            SetColor(COLOR_DEFAULT);
            cout << " Controls:" << endl;
            cout << "  - W or Up Arrow    : Move UP" << endl;
            cout << "  - S or Down Arrow  : Move DOWN" << endl;
            cout << "  - A or Left Arrow  : Move LEFT" << endl;
            cout << "  - D or Right Arrow : Move RIGHT" << endl;
            cout << "  - P                : Pause / Resume" << endl;
            cout << "  - X                : Quit Game" << endl;
            cout << "\n Objective:" << endl;
            cout << "  - Eat red fruits (F) to grow & gain points (+10)." << endl;
            cout << "  - Avoid hitting outer walls (#) or your tail (o)." << endl;
            cout << "----------------------------------------" << endl;
            cout << "Press any key to return to menu...";
            _getch();
            ShowMenu();
            break;
        } else if (key == '4') {
            SetColor(COLOR_DEFAULT);
            exit(0);
        }
    }
}

// Render dynamic game board
void Draw() {
    ResetCursorPosition(); // Eliminates screen flicker compared to system("cls")

    // Header & Scoreboard
    SetColor(COLOR_TEXT);
    cout << "====== SNAKE GAME ======" << endl;
    SetColor(COLOR_SCORE);
    cout << "Score: " << setw(4) << left << score 
         << " High Score: " << setw(4) << left << highScore << endl;
    
    if (isPaused) {
        SetColor(COLOR_FRUIT);
        cout << "   *** GAME PAUSED ***  " << endl;
    } else {
        cout << "                        " << endl;
    }

    // Dynamic Board Array Grid Logic
    for (int i = 0; i < HEIGHT; i++) {
        for (int j = 0; j < WIDTH; j++) {
            // Draw Top and Bottom Borders
            if (i == 0 || i == HEIGHT - 1) {
                SetColor(COLOR_BORDER);
                cout << "#";
            }
            // Draw Left and Right Side Walls
            else if (j == 0 || j == WIDTH - 1) {
                SetColor(COLOR_BORDER);
                cout << "#";
            }
            // Draw Snake Head
            else if (i == y && j == x) {
                SetColor(COLOR_HEAD);
                cout << "O";
            }
            // Draw Fruit
            else if (i == fruitY && j == fruitX) {
                SetColor(COLOR_FRUIT);
                cout << "F";
            }
            else {
                bool printTail = false;
                // Loop through array to check if position contains snake tail segment
                for (int k = 0; k < nTail; k++) {
                    if (tailX[k] == j && tailY[k] == i) {
                        SetColor(COLOR_BODY);
                        cout << "o";
                        printTail = true;
                        break;
                    }
                }
                // Empty Space
                if (!printTail) {
                    cout << " ";
                }
            }
        }
        cout << "\n";
    }

    SetColor(COLOR_TEXT);
    cout << "------------------------" << endl;
    cout << "Controls: WASD/Arrows | P: Pause | X: Quit" << endl;
    SetColor(COLOR_DEFAULT);
}

// Handle User Input (Non-blocking using _kbhit and _getch)
void Input() {
    if (_kbhit()) {
        int key = _getch();
        
        // Handle Arrow Keys (Extended key codes)
        if (key == 0 || key == 224) {
            key = _getch();
            switch (key) {
            case 72: // Up Arrow
                if (dir != DOWN || nTail == 0) dir = UP;
                break;
            case 80: // Down Arrow
                if (dir != UP || nTail == 0) dir = DOWN;
                break;
            case 75: // Left Arrow
                if (dir != RIGHT || nTail == 0) dir = LEFT;
                break;
            case 77: // Right Arrow
                if (dir != LEFT || nTail == 0) dir = RIGHT;
                break;
            }
        } else {
            // Standard WASD / Controls
            switch (tolower(key)) {
            case 'a':
                if (dir != RIGHT || nTail == 0) dir = LEFT;
                break;
            case 'd':
                if (dir != LEFT || nTail == 0) dir = RIGHT;
                break;
            case 'w':
                if (dir != DOWN || nTail == 0) dir = UP;
                break;
            case 's':
                if (dir != UP || nTail == 0) dir = DOWN;
                break;
            case 'p':
                isPaused = !isPaused;
                break;
            case 'x':
                gameOver = true;
                break;
            }
        }
    }
}

// Core Game Logic & Physics
void Logic() {
    if (isPaused || dir == STOP) return;

    // Array manipulation: Shift snake tail segments using a loop
    int prevX = tailX[0];
    int prevY = tailY[0];
    int prev2X, prev2Y;
    tailX[0] = x;
    tailY[0] = y;

    for (int i = 1; i < nTail; i++) {
        prev2X = tailX[i];
        prev2Y = tailY[i];
        tailX[i] = prevX;
        tailY[i] = prevY;
        prevX = prev2X;
        prevY = prev2Y;
    }

    // Move Snake Head based on Direction
    switch (dir) {
    case LEFT:
        x--;
        break;
    case RIGHT:
        x++;
        break;
    case UP:
        y--;
        break;
    case DOWN:
        y++;
        break;
    default:
        break;
    }

    // Condition Check: Wall Collision (Loss Condition)
    if (x <= 0 || x >= WIDTH - 1 || y <= 0 || y >= HEIGHT - 1) {
        gameOver = true;
    }

    // Condition Check: Self Collision (Loss Condition)
    for (int i = 0; i < nTail; i++) {
        if (tailX[i] == x && tailY[i] == y) {
            gameOver = true;
        }
    }

    // Condition Check: Fruit Eating Logic
    if (x == fruitX && y == fruitY) {
        score += 10;
        if (score > highScore) {
            highScore = score;
        }
        nTail++; // Grow snake tail
        
        // Win condition check
        if (nTail >= MAX_TAIL) {
            gameWin = true;
            gameOver = true;
        } else {
            SpawnFruit();
        }
    }
}

// Game Over / Win Screen with Replay Option
bool ShowGameOverScreen() {
    system("cls");
    if (gameWin) {
        SetColor(COLOR_HEAD);
        cout << "========================================" << endl;
        cout << "         CONGRATULATIONS! YOU WIN!       " << endl;
        cout << "========================================" << endl;
    } else {
        SetColor(COLOR_FRUIT);
        cout << "========================================" << endl;
        cout << "               GAME OVER                " << endl;
        cout << "========================================" << endl;
    }

    SetColor(COLOR_TEXT);
    cout << " Final Score : " << score << endl;
    cout << " High Score  : " << highScore << endl;
    cout << " Snake Length: " << nTail + 1 << endl;
    cout << "----------------------------------------" << endl;
    SetColor(COLOR_SCORE);
    cout << " Do you want to play again? (Y / N): ";

    while (true) {
        char ch = _getch();
        if (tolower(ch) == 'y') {
            SetColor(COLOR_DEFAULT);
            return true; // Replay
        } else if (tolower(ch) == 'n' || ch == 27) { // N or ESC
            SetColor(COLOR_DEFAULT);
            return false; // Exit to menu/exit program
        }
    }
}

// Main Program Entry Point
int main() {
    // Seed Random Number Generator
    srand((unsigned int)time(0));

    bool playAgain = true;

    while (playAgain) {
        ShowMenu();
        Setup();

        // Main Gameplay Loop
        system("cls");
        while (!gameOver) {
            Draw();
            Input();
            Logic();
            Sleep(sleepDelay); // Controls game speed
        }

        // Show Game Over and Ask for Replay
        playAgain = ShowGameOverScreen();
    }

    system("cls");
    SetColor(COLOR_TEXT);
    cout << "Thank you for playing Snake Game! Goodbye!" << endl;
    SetColor(COLOR_DEFAULT);
    return 0;
}
