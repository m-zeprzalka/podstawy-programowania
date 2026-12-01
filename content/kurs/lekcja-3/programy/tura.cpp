#include <iostream>
using namespace std;

int main()
{
    int tura;
    cout << "Podaj numer tury: ";
    cin >> tura;

    // Reszta z dzielenia przez 2 jest równa 0 tylko dla liczb parzystych
    if (tura % 2 == 0)
    {
        cout << "Ruch gracza." << endl;
    }
    else
    {
        cout << "Ruch potwora." << endl;
    }
    return 0;
}
