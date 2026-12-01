#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 4;   // rozmiar tablicy: stała
    // wartości przedmiotów w złocie
    int plecak[ROZMIAR] = {12, 5, 30, 8};

    // indeksy od 0
    cout << "Pierwszy przedmiot: " << plecak[0] << endl;
    cout << "Ostatni przedmiot: " << plecak[ROZMIAR - 1] << endl;

    plecak[1] = 50;   // nowy przedmiot w szufladzie 1
    plecak[2]++;   // element tablicy działa jak zwykła zmienna

    // Pętla przechodzi przez wszystkie szuflady: i = 0, 1, 2, 3
    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << "plecak[" << i << "] = " << plecak[i] << endl;
    }
    return 0;
}
