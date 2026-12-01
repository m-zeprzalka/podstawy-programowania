#include <iostream>
#include <string>
using namespace std;

// Napisz klasę Prostokat:
//  - pola prywatne szerokosc i wysokosc (int),
//  - konstruktor Prostokat(int s, int w),
//  - setRozmiar(int s, int w): zmienia rozmiar tylko wtedy,
//    gdy oba wymiary są od 1 do 20, inaczej wypisuje „Zły rozmiar.”,
//  - pole() i obwod(): zwracają pole i obwód,
//  - rysuj(): rysuje prostokąt ze znaków #.

int main()
{
    Prostokat p(4, 2);
    p.rysuj();
    cout << "Pole: " << p.pole() << ", obwód: " << p.obwod() << endl;
    p.setRozmiar(0, 5);
    p.setRozmiar(3, 3);
    p.rysuj();
    cout << "Pole: " << p.pole() << ", obwód: " << p.obwod() << endl;
    return 0;
}
