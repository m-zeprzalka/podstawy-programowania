#include <iostream>
using namespace std;

// Napisz funkcję ilePowyzej(t, rozmiar, prog), która zwraca,
// ile elementów tablicy jest większych od prog.

int main()
{
    const int ROZMIAR = 6;
    int wyniki[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> wyniki[i];
    }
    int prog;
    cin >> prog;
    cout << "Powyżej progu: " << ilePowyzej(wyniki, ROZMIAR, prog) << endl;
    return 0;
}
