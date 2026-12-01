#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie;
    int dni;

    cout << "Jak masz na imię? ";
    cin >> imie;
    cout << "Ile dni trwała podróż? ";
    cin >> dni;

    cout << "Witaj, " << imie << "!" << endl;
    cout << "Czas podróży w godzinach: " << dni * 24 << endl;
    return 0;
}
