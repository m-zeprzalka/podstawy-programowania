#include <iostream>
using namespace std;

int main()
{
    int poziom;
    bool maKlucz;
    int zloto;
    cout << "Poziom: ";
    cin >> poziom;
    cout << "Masz klucz? (1/0): ";
    cin >> maKlucz;
    cout << "Złoto: ";
    cin >> zloto;

    // Nawias jest konieczny: && ma wyższy priorytet niż ||
    bool wejscie = poziom >= 5 && (maKlucz || zloto >= 100);
    cout << "Wejście do lochu: " << wejscie << endl;
    return 0;
}
