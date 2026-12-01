#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main()
{
    string imie;
    cout << "Imię bohatera: ";
    cin >> imie;

    imie[0] = toupper(imie[0]);
    int dlugosc = imie.length();
    for (int i = 1; i < dlugosc; i++)
    {
        imie[i] = tolower(imie[i]);
    }
    cout << "Bohater: " << imie << endl;
    return 0;
}
