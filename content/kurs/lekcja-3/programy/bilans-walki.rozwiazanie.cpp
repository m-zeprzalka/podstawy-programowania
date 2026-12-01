#include <iostream>
using namespace std;

int main()
{
    int zadane;
    int otrzymane;
    cout << "Obrażenia zadane: ";
    cin >> zadane;
    cout << "Obrażenia otrzymane: ";
    cin >> otrzymane;

    int bilans = zadane - otrzymane;
    if (bilans > 0)
    {
        cout << "Wygrywasz walkę." << endl;
    }
    else if (bilans == 0)
    {
        cout << "Remis." << endl;
    }
    else
    {
        cout << "Przegrywasz walkę." << endl;
    }
    return 0;
}
