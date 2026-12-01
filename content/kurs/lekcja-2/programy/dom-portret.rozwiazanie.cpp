#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie;
    char klasa;

    cout << "Imię bohatera: ";
    cin >> imie;
    cout << "Klasa (W, M albo L): ";
    cin >> klasa;

    cout << endl;
    cout << "    ___" << endl;
    cout << "   (o o)" << endl;
    cout << "    \\-/" << endl;
    cout << "   /|^|\\" << endl;
    cout << "    / \\" << endl;
    cout << endl;
    cout << "Bohater: " << imie << endl;
    cout << "Klasa: " << klasa << endl;
    return 0;
}
