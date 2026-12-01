#include <iostream>
#include <string>
using namespace std;

// Napisz klasę Skarbiec:
//  - pole prywatne zloto (int), na start 0 (konstruktor domyślny),
//  - wplac(int ile): dodaje złoto,
//  - wyplac(int ile): gdy złota jest za mało, wypisuje „Za mało złota w skarbcu.”
//    i nic nie zmienia, w przeciwnym razie odejmuje,
//  - getZloto(): zwraca stan skarbca.

int main()
{
    Skarbiec skarbiec;
    int wplata;
    int wyplata;
    cin >> wplata >> wyplata;
    skarbiec.wplac(wplata);
    skarbiec.wyplac(wyplata);
    cout << "W skarbcu: " << skarbiec.getZloto() << endl;
    return 0;
}
