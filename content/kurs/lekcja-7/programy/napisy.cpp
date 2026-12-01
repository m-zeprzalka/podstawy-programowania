#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie = "Aria";
    string klasa = "mag";

    // + skleja napisy
    string karta = imie + " (" + klasa + ")";
    cout << karta << endl;
    cout << "Długość: " << karta.length() << endl;   // size() daje to samo

    // Znaki numerujemy od 0, jak w tablicy
    cout << "Pierwsza litera: " << imie[0] << endl;
    cout << "Ostatnia litera: " << imie.at(imie.length() - 1) << endl;

    imie[0] = 'O';      // napis można zmieniać znak po znaku
    imie += "n";        // += dopisuje na końcu
    cout << "Nowe imię: " << imie << endl;
    return 0;
}
