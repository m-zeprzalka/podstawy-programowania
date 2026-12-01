#include <iostream>
#include <iomanip>
using namespace std;

// Napisz klasę Zegar:
//  - pole prywatne minuty: minuty od północy (0-1439),
//  - konstruktor Zegar(int godziny, int noweMinuty),
//  - dodajMinuty(int ile): po 23:59 zegar wraca do 00:00,
//  - pokaz(): wypisuje czas jako GG:MM, np. 07:05 (z zerami z przodu),
//    i kończy linię (endl).

int main()
{
    int godziny;
    int minuty;
    int ileDodac;
    cin >> godziny >> minuty >> ileDodac;

    Zegar zegar(godziny, minuty);
    zegar.pokaz();
    zegar.dodajMinuty(ileDodac);
    zegar.pokaz();
    return 0;
}
