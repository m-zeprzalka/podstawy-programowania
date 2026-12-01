#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie;
    cout << "Imię i przydomek: ";
    getline(cin, imie);   // cała linia, razem ze spacjami

    string haslo;
    cout << "Hasło: ";
    cin >> haslo;         // tylko do pierwszej spacji

    cout << "Witaj, " << imie << "!" << endl;
    if (haslo == "smok")
    {
        cout << "Hasło poprawne. Brama się otwiera." << endl;
    }
    else
    {
        cout << "Złe hasło." << endl;
    }

    // < porównuje jak w słowniku: znak po znaku, według kodów
    if (imie < "N")
    {
        cout << "Twoje imię jest w pierwszej połowie alfabetu." << endl;
    }
    return 0;
}
