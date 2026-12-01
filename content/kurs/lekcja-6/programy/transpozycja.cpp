#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 2;
    const int KOLUMNY = 3;
    int mapa[WIERSZE][KOLUMNY];
    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            cin >> mapa[w][k];
        }
    }

    // Wypisz mapę odbitą względem przekątnej (transpozycja):
    // wiersze stają się kolumnami. Wynik ma 3 wiersze po 2 liczby.

    return 0;
}
