#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 3;
    const int KOLUMNY = 4;
    // 0 = pusto, 1 = skrzynia, 2 = wróg
    int plansza[WIERSZE][KOLUMNY] = {
        {0, 1, 0, 2},
        {0, 0, 0, 0},
        {2, 0, 1, 0}
    };

    // [wiersz][kolumna], oba indeksy od 0
    cout << "Pole [0][3]: " << plansza[0][3] << endl;
    plansza[1][2] = 1;   // nowa skrzynia w wierszu 1, kolumnie 2

    // Wypisanie jako siatka: pętla po wierszach, w niej po kolumnach
    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            cout << plansza[w][k] << " ";
        }
        cout << endl;
    }
    return 0;
}
