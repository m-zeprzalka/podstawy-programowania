#include <iostream>
using namespace std;

// Napisz funkcję maksimum(t, rozmiar), która zwraca
// największy element tablicy.

int main()
{
    const int ROZMIAR = 5;
    int ciosy[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> ciosy[i];
    }
    cout << "Największy cios: " << maksimum(ciosy, ROZMIAR) << endl;
    return 0;
}
