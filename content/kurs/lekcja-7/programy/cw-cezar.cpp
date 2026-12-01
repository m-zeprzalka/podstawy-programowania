#include <iostream>
#include <string>
using namespace std;

int main()
{
    const int PRZESUNIECIE = 3;
    string tekst;
    cout << "Tekst (wielkie litery): ";
    cin >> tekst;

    // Zaszyfruj tekst szyfrem Cezara: każdą literę A-Z przesuń o 3.
    // Po Z wracamy na początek: X → A, Y → B, Z → C.
    // Wypisz: „Szyfr: …”.

    return 0;
}
