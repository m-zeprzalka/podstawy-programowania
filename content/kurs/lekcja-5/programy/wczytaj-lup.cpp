#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 5;
    int lup[ROZMIAR];

    // Wczytanie: każdy obrót pętli wypełnia jedną szufladę
    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << "Wartość do szuflady " << i << ": ";
        cin >> lup[i];
    }

    // Suma: zaczynamy od 0 i dodajemy kolejne elementy
    int suma = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        suma += lup[i];
    }

    // Kopiowanie: tablic nie da się przypisać znakiem =,
    // kopiujemy element po elemencie
    int kopia[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        kopia[i] = lup[i];
    }

    cout << "Łup razem: " << suma << endl;
    cout << "Pierwszy w kopii: " << kopia[0] << endl;
    return 0;
}
