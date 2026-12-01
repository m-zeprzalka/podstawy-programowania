#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 5;
    const int KOLUMNY = 8;
    char mapa[WIERSZE][KOLUMNY];

    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            // brzeg: pierwszy lub ostatni wiersz, pierwsza lub ostatnia kolumna
            if (w == 0 || w == WIERSZE - 1 || k == 0 || k == KOLUMNY - 1)
            {
                mapa[w][k] = '#';
            }
            else
            {
                mapa[w][k] = '.';
            }
        }
    }

    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            cout << mapa[w][k];
        }
        cout << endl;
    }
    return 0;
}
