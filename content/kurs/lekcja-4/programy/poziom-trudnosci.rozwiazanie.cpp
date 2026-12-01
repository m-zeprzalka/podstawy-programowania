#include <iostream>
using namespace std;

int main()
{
    int poziom;
    cout << "Poziom trudności (1-3): ";
    cin >> poziom;

    // Wartownik to przedział: pętla działa,
    // dopóki wartość jest spoza 1-3
    while (poziom < 1 || poziom > 3)
    {
        cout << "Niepoprawny wybór." << endl;
        cout << "Poziom trudności (1-3): ";
        cin >> poziom;
    }

    cout << "Wybrany poziom: " << poziom << endl;
    return 0;
}
