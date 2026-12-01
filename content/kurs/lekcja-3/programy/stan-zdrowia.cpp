#include <iostream>
using namespace std;

int main()
{
    int zycie;
    cout << "Podaj życie bohatera: ";
    cin >> zycie;

    // Warunki sprawdzane są po kolei. Wykona się tylko pierwsza pasująca gałąź.
    if (zycie > 70)
    {
        cout << "Zdrowy" << endl;
    }
    else if (zycie > 30)
    {
        cout << "Ranny" << endl;
    }
    else if (zycie > 0)
    {
        cout << "Ciężko ranny" << endl;
    }
    else
    {
        cout << "Pokonany" << endl;
    }
    return 0;
}
