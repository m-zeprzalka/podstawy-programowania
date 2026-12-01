#include <iostream>
using namespace std;

int main()
{
    int tura;
    cout << "Numer tury: ";
    cin >> tura;

    cout << (tura % 2 == 0 ? "Ruch gracza." : "Ruch potwora.") << endl;
    return 0;
}
