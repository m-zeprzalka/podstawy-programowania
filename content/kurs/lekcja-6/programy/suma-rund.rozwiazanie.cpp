#include <iostream>
using namespace std;

int main()
{
    const int DRUZYNY = 3;
    const int RUNDY = 4;
    int punkty[DRUZYNY][RUNDY];

    for (int d = 0; d < DRUZYNY; d++)
    {
        for (int r = 0; r < RUNDY; r++)
        {
            cin >> punkty[d][r];
        }
    }

    // Pętla zewnętrzna po kolumnach, wewnętrzna po wierszach
    for (int r = 0; r < RUNDY; r++)
    {
        int suma = 0;
        for (int d = 0; d < DRUZYNY; d++)
        {
            suma += punkty[d][r];
        }
        cout << "Runda " << r + 1 << ": " << suma << endl;
    }
    return 0;
}
