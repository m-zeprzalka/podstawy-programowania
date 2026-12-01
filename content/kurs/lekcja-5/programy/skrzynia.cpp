#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 8;
    int skrzynia[ROZMIAR];

    cout << "Wartości 8 przedmiotów: ";
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> skrzynia[i];
    }

    // 1. Wypisz zawartość skrzyni
    // 2. Najcenniejszy przedmiot i jego szuflada
    // 3. Wartość całej skrzyni
    // 4. Rozdawanie na zmianę: szuflady parzyste dla gracza 1,
    //    nieparzyste dla gracza 2

    return 0;
}
