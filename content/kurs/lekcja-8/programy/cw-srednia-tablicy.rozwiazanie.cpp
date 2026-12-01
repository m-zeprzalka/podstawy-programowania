#include <iostream>
using namespace std;

double srednia(int t[], int rozmiar)
{
    int suma = 0;
    for (int i = 0; i < rozmiar; i++)
    {
        suma += t[i];
    }
    return static_cast<double>(suma) / rozmiar;
}

int main()
{
    const int ROZMIAR = 4;
    int strzaly[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> strzaly[i];
    }
    cout << "Średnia: " << srednia(strzaly, ROZMIAR) << endl;
    return 0;
}
