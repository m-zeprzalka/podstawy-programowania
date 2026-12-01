#include <iostream>
using namespace std;

int main()
{
    int tura;
    cout << "Numer tury: ";
    cin >> tura;

    // Zamień ten if-else na jedną linię z operatorem ?:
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
