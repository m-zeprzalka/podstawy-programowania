#include <iostream>
using namespace std;

int main()
{
    int szerokosc;
    int wysokosc;
    cout << "Szerokość i wysokość komnaty: ";
    cin >> szerokosc >> wysokosc;

    for (int i = 0; i < wysokosc; i++)
    {
        for (int j = 0; j < szerokosc; j++)
        {
            cout << "#";
        }
        cout << endl;
    }
    return 0;
}
