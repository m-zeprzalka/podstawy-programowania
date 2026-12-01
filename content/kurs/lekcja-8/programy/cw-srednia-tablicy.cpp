#include <iostream>
using namespace std;

// Napisz funkcję srednia(t, rozmiar), która zwraca
// średnią elementów tablicy jako double.

int main()
{
    const int ROZMIAR = 4;
    int strzaly[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> strzaly[i];
    }
    cout << "Średnia: " << srednia(strzaly, ROZMIAR) << endl;
    return 0;
}
