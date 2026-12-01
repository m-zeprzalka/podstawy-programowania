#include <iostream>
using namespace std;

int main()
{
    int wartosc;
    cout << "Wartość łupu w złocie: ";
    cin >> wartosc;

    if (wartosc < 0)
    {
        cout << "Błędna wartość." << endl;
    }
    else if (wartosc >= 1000)
    {
        cout << "Legendarny" << endl;
    }
    else if (wartosc >= 300)
    {
        cout << "Epicki" << endl;
    }
    else if (wartosc >= 100)
    {
        cout << "Rzadki" << endl;
    }
    else
    {
        cout << "Zwykły" << endl;
    }
    return 0;
}
