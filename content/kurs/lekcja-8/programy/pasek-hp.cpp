#include <iostream>
using namespace std;

// Napisz funkcję pokazPasekHP(hp, maks): jeden znak # na każde 10 HP,
// a brakujące do maks życie jako znaki - (też po 10 HP na znak).
// Przykład: pokazPasekHP(70, 100) wypisuje [#######---]

int main()
{
    pokazPasekHP(70, 100);
    pokazPasekHP(30, 50);
    pokazPasekHP(100, 100);
    return 0;
}
