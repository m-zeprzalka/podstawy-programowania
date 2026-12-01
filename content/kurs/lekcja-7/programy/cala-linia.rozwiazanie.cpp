#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie;
    cout << "Imię i nazwisko bohatera: ";
    getline(cin, imie);   // cin >> czyta tylko do spacji
    cout << "Witaj, " << imie << "!" << endl;
    return 0;
}
