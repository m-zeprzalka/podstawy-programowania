#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 2;
    const int KOLUMNY = 3;
    int mapa[WIERSZE][KOLUMNY] = {
        {1, 2, 3},
        {4, 5, 6}
    };

    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            // najpierw wiersz, potem kolumna
            cout << mapa[w][k] << " ";
        }
        cout << endl;
    }
    return 0;
}
