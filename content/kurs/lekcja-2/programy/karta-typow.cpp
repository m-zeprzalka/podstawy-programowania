#include <iostream>
using namespace std;

int main()
{
    bool zyje = true;               // prawda albo fałsz
    char klasa = 'W';               // jeden znak: W jak wojownik
    int zycie = 120;                // liczba całkowita
    float szansaKrytyczna = 0.15;   // ułamek, mniejsza dokładność
    double szczescie = 0.0725;      // ułamek, większa dokładność

    cout << "Żyje: " << zyje << endl;
    cout << "Klasa: " << klasa << endl;
    cout << "Życie: " << zycie << endl;
    cout << "Szansa na cios krytyczny: " << szansaKrytyczna << endl;
    cout << "Szczęście: " << szczescie << endl;

    // sizeof podaje, ile bajtów zajmuje zmienna albo typ
    cout << "bool zajmuje " << sizeof(zyje) << " B" << endl;
    cout << "int zajmuje " << sizeof(zycie) << " B" << endl;
    cout << "double zajmuje " << sizeof(double) << " B" << endl;
    return 0;
}
