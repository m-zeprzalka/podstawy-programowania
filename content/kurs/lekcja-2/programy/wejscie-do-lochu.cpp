#include <iostream>
using namespace std;

int main()
{
    int poziom;
    bool maKlucz;
    cout << "Twój poziom: ";
    cin >> poziom;
    cout << "Masz klucz? (1 = tak, 0 = nie): ";
    cin >> maKlucz;

    // Porównanie i operatory logiczne dają wartość typu bool
    bool moznaWejsc = poziom >= 5 && maKlucz;
    cout << "Możesz wejść do lochu: " << moznaWejsc << endl;

    // boolalpha: od teraz cout pisze true/false zamiast 1/0
    cout << "To samo słowami: " << boolalpha << moznaWejsc << endl;
    return 0;
}
