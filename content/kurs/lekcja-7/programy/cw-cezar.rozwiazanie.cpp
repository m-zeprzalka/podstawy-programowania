#include <iostream>
#include <string>
using namespace std;

int main()
{
    const int PRZESUNIECIE = 3;
    string tekst;
    cout << "Tekst (wielkie litery): ";
    cin >> tekst;

    int dlugosc = tekst.length();

    for (int i = 0; i < dlugosc; i++)
    {
        // numer litery w alfabecie (A = 0), przesunięcie, zawinięcie przez % 26
        int numer = tekst[i] - 'A';
        numer = (numer + PRZESUNIECIE) % 26;
        tekst[i] = 'A' + numer;
    }
    cout << "Szyfr: " << tekst << endl;
    return 0;
}
