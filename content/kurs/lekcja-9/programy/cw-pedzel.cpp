#include <iostream>
#include <string>
using namespace std;

// Napisz klasę według rysunku klasy
// (+ publiczne, - prywatne):
//
//  Pedzel
//  --
//  -kolor: string
//  -grubosc: int
//  --
//  +Pedzel(nowyKolor: string, nowaGrubosc: int)
//  +maluj(): void
//  +setGrubosc(nowaGrubosc: int): void
//
//  maluj() wypisuje: „Maluję kolorem KOLOR, grubość GRUBOSC”.
//  setGrubosc przyjmuje tylko wartości od 1 do 50, inne ignoruje.

int main()
{
    Pedzel pedzel("czerwonym", 5);
    pedzel.maluj();
    pedzel.setGrubosc(80);
    pedzel.maluj();
    pedzel.setGrubosc(12);
    pedzel.maluj();
    return 0;
}
