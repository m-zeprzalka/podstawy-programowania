#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 4;
    const int KOLUMNY = 6;
    // miecz skierowany w prawo
    int obrazek[WIERSZE][KOLUMNY] = {
        {0, 1, 0, 0, 0, 0},
        {1, 1, 1, 1, 1, 1},
        {0, 1, 0, 0, 0, 0},
        {0, 0, 0, 0, 0, 0}
    };

    // Program rysuje miecz skierowany w prawo.
    // Przerób go tak, żeby rysował miecz odbity w poziomie (w lewo).
    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            if (obrazek[w][k] == 1)
            {
                cout << "#";
            }
            else
            {
                cout << ".";
            }
        }
        cout << endl;
    }
    return 0;
}
