#include <iostream>
using namespace std;

int main()
{
    int rzut;
    int atak;
    cout << "Rzut kością (1-20) i atak: ";
    cin >> rzut >> atak;

    // Uzupełnij jedną linią z operatorem ?:
    // przy rzucie 20 obrażenia to podwójny atak, w przeciwnym razie zwykły atak.
    int obrazenia = 0;

    cout << "Obrażenia: " << obrazenia << endl;
    return 0;
}
