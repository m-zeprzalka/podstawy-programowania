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

    // Zewnętrzna pętla po kolumnach oryginału, wewnętrzna po wierszach
    for (int k = 0; k < KOLUMNY; k++)
    {
        for (int w = 0; w < WIERSZE; w++)
        {
            cout << mapa[w][k] << " ";
        }
        cout << endl;
    }
    return 0;
}
