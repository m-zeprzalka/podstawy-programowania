#include <iostream>
using namespace std;

int main()
{
    int zrecznosc;
    cout << "Podaj zręczność: ";
    cin >> zrecznosc;

    // Blok w klamrach wykona się tylko wtedy, gdy warunek jest prawdziwy
    if (zrecznosc >= 7)
    {
        cout << "Unikasz pułapki!" << endl;
    }

    // Ta linia stoi poza if, więc wykona się zawsze
    cout << "Idziesz dalej." << endl;
    return 0;
}
