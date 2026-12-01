#include <iostream>
#include <string>
using namespace std;

// Napisz klasę Mikstura:
//  - pola publiczne: nazwa (string) i moc (int),
//  - metoda opis(), która wypisuje: „Mikstura NAZWA (+MOC HP)”.

int main()
{
    Mikstura mala;
    mala.nazwa = "lecznicza";
    mala.moc = 20;

    Mikstura duza;
    duza.nazwa = "smocza";
    duza.moc = 75;

    mala.opis();
    duza.opis();
    return 0;
}
