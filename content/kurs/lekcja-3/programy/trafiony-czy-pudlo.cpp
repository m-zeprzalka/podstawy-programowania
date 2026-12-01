#include <iostream>
using namespace std;

int main()
{
    int rzut;
    cout << "Rzut kością (1-20): ";
    cin >> rzut;

    // warunek ? wartość gdy prawda : wartość gdy fałsz
    cout << (rzut >= 10 ? "Trafiony!" : "Pudło!") << endl;

    // Wynik ?: można też zapisać w zmiennej
    int obrazenia = (rzut == 20) ? 10 : 5;
    cout << "Obrażenia: " << obrazenia << endl;
    return 0;
}
