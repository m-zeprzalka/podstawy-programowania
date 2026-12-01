#include <iostream>
using namespace std;

int main()
{
    int suma = 0;
    int ile = 0;
    int wartosc;

    cout << "Wartość przedmiotu (0 kończy): ";
    cin >> wartosc;
    while (wartosc != 0)   // 0 to wartownik
    {
        suma += wartosc;
        ile++;
        cout << "Wartość przedmiotu (0 kończy): ";
        cin >> wartosc;
    }

    cout << "Przedmiotów: " << ile << endl;
    cout << "Suma: " << suma << endl;
    return 0;
}
