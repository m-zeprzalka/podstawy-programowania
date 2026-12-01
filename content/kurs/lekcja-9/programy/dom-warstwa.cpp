#include <iostream>
#include <string>
using namespace std;

// Napisz klasę Warstwa (jak warstwa w programie graficznym):
//  - pola prywatne: nazwa (string), krycie (int, 0-100), widoczna (bool),
//  - konstruktor Warstwa(string nowaNazwa): krycie 100, widoczna = true,
//  - setKrycie(int k): wartości poniżej 0 zamienia na 0, powyżej 100 na 100,
//  - ukryj(): widoczna = false, pokaz(): widoczna = true,
//  - opis(): wypisuje „NAZWA: krycie K%, widoczna” albo „…, ukryta”.

int main()
{
    Warstwa tlo("Tło");
    Warstwa cien("Cień");
    cien.setKrycie(40);
    tlo.ukryj();
    tlo.opis();
    cien.opis();
    cien.setKrycie(150);
    tlo.pokaz();
    tlo.setKrycie(-20);
    tlo.opis();
    cien.opis();
    return 0;
}
