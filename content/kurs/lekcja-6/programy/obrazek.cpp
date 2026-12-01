#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 5;
    const int KOLUMNY = 5;
    int obrazek[WIERSZE][KOLUMNY] = {
        {0, 1, 0, 1, 0},
        {1, 1, 1, 1, 1},
        {1, 1, 1, 1, 1},
        {0, 1, 1, 1, 0},
        {0, 0, 1, 0, 0}
    };

    // Wypisz obrazek: 0 jako '.', 1 jako '#'.
    // Każdy wiersz tablicy to jedna linia na ekranie.

    return 0;
}
