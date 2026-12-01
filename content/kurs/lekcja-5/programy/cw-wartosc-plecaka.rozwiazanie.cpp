#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 6;
    int plecak[ROZMIAR] = {12, 5, 30, 8, 30, 1};

    int suma = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        suma += plecak[i];
    }

    cout << "Wartość plecaka: " << suma << endl;
    return 0;
}
