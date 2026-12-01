#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

int main()
{
    const int TOWARY = 4;
    string nazwy[TOWARY] = {"Miecz", "Tarcza", "Kolczuga", "Sztylet"};
    double ceny[TOWARY] = {120, 85.5, 42.25, 99.9};

    cout << fixed << setprecision(2);
    double suma = 0;
    for (int i = 0; i < TOWARY; i++)
    {
        cout << left << setw(10) << nazwy[i] << right << setw(9) << ceny[i] << endl;
        suma += ceny[i];
    }
    cout << left << setw(10) << "Razem" << right << setw(9) << suma << endl;
    return 0;
}
