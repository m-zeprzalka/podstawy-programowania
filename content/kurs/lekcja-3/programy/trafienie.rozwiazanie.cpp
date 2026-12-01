#include <iostream>
using namespace std;

int main()
{
    int rzut;
    int obrona;
    cout << "Wynik rzutu kością (1-20): ";
    cin >> rzut;
    cout << "Obrona goblina: ";
    cin >> obrona;

    if (rzut >= obrona)
    {
        cout << "Trafienie!" << endl;
    }
    else
    {
        cout << "Pudło!" << endl;
    }
    return 0;
}
