#include <iostream>
using namespace std;

// int przed nazwą: funkcja zwraca liczbę całkowitą
int obrazenia(int atak, int obrona)
{
    int wynik = atak - obrona;
    if (wynik < 0)
    {
        wynik = 0;   // obrona nie leczy
    }
    return wynik;    // zwróć wynik do miejsca wywołania
}

double srednia(int a, int b, int c)
{
    return (a + b + c) / 3.0;
}

int main()
{
    int cios = obrazenia(12, 5);          // wynik zapisany w zmiennej
    cout << "Cios: " << cios << endl;
    cout << "Słaby cios: " << obrazenia(3, 8) << endl;   // wynik od razu wypisany
    cout << "Średnia: " << srednia(10, 7, 8) << endl;
    return 0;
}
