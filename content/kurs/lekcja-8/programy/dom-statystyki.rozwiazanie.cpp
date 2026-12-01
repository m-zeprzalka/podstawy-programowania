#include <iostream>
using namespace std;

int minimum(int t[], int rozmiar)
{
    int wynik = t[0];
    for (int i = 1; i < rozmiar; i++)
    {
        if (t[i] < wynik)
        {
            wynik = t[i];
        }
    }
    return wynik;
}

int maksimum(int t[], int rozmiar)
{
    int wynik = t[0];
    for (int i = 1; i < rozmiar; i++)
    {
        if (t[i] > wynik)
        {
            wynik = t[i];
        }
    }
    return wynik;
}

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
    const int ROZMIAR = 6;
    int punkty[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> punkty[i];
    }
    cout << "Minimum: " << minimum(punkty, ROZMIAR) << endl;
    cout << "Maksimum: " << maksimum(punkty, ROZMIAR) << endl;
    cout << "Średnia: " << srednia(punkty, ROZMIAR) << endl;
    return 0;
}
