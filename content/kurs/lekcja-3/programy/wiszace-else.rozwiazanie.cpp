#include <iostream>
using namespace std;

int main()
{
    int poziom = 3;
    bool maKlucz = false;

    // Klamry mówią wprost, do którego if należy else
    if (poziom >= 5)
    {
        if (maKlucz)
            cout << "Wchodzisz do lochu." << endl;
    }
    else
    {
        cout << "Za niski poziom." << endl;
    }

    cout << "Koniec." << endl;
    return 0;
}
