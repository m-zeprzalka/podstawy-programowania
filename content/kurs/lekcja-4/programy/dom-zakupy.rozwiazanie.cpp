#include <iostream>
using namespace std;

int main()
{
    int suma = 0;
    int wybor;

    do
    {
        cout << "1. Miecz (120)  2. Mikstura (30)  0. Koniec: ";
        cin >> wybor;
        switch (wybor)
        {
            case 1:
                suma += 120;
                break;
            case 2:
                suma += 30;
                break;
            case 0:
                break;
            default:
                cout << "Nie ma takiego towaru." << endl;
        }
    } while (wybor != 0);

    cout << "Do zapłaty: " << suma << endl;
    return 0;
}
