#include <iostream>
using namespace std;

int main()
{
    int minuty;
    cout << "Ile minut trwała wyprawa? ";
    cin >> minuty;

    const int MINUT_NA_DOBE = 24 * 60;
    int dni = minuty / MINUT_NA_DOBE;
    int reszta = minuty % MINUT_NA_DOBE;   // minuty, które nie złożyły się w dobę
    int godziny = reszta / 60;
    int zostalo = reszta % 60;

    cout << "Dni: " << dni << endl;
    cout << "Godziny: " << godziny << endl;
    cout << "Minuty: " << zostalo << endl;
    return 0;
}
