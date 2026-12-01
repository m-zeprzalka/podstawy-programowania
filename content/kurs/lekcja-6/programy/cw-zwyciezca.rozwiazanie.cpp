#include <iostream>
using namespace std;

int main()
{
    const int DRUZYNY = 4;
    const int RUNDY = 3;
    int punkty[DRUZYNY][RUNDY] = {
        {8, 6, 9},
        {10, 4, 7},
        {5, 12, 9},
        {9, 9, 4}
    };

    int najlepsza = 0;
    int najwiecej = 0;
    for (int d = 0; d < DRUZYNY; d++)
    {
        int suma = 0;
        for (int r = 0; r < RUNDY; r++)
        {
            suma += punkty[d][r];
        }
        if (suma > najwiecej)
        {
            najwiecej = suma;
            najlepsza = d;
        }
    }
    cout << "Wygrywa drużyna " << najlepsza + 1 << " z wynikiem " << najwiecej << endl;
    return 0;
}
