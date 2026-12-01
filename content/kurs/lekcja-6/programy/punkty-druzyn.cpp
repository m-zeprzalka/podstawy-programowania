#include <iostream>
using namespace std;

int main()
{
    const int DRUZYNY = 3;
    const int RUNDY = 4;
    // wiersz = drużyna, kolumna = runda
    int punkty[DRUZYNY][RUNDY] = {
        {10, 5, 8, 12},
        {7, 9, 9, 6},
        {12, 3, 10, 4}
    };

    // Suma w wierszu: wszystkie rundy jednej drużyny
    for (int d = 0; d < DRUZYNY; d++)
    {
        int suma = 0;
        for (int r = 0; r < RUNDY; r++)
        {
            suma += punkty[d][r];
        }
        cout << "Drużyna " << d + 1 << ": " << suma << endl;
    }

    // Suma w kolumnie: wszystkie drużyny w jednej rundzie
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
