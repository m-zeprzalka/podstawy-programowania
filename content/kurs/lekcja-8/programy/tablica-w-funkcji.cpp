#include <iostream>
using namespace std;

// Tablicę przekazujemy razem z jej rozmiarem
int suma(int t[], int rozmiar)
{
    int wynik = 0;
    for (int i = 0; i < rozmiar; i++)
    {
        wynik += t[i];
    }
    return wynik;
}

void wypisz(int t[], int rozmiar)
{
    for (int i = 0; i < rozmiar; i++)
    {
        cout << t[i] << " ";
    }
    cout << endl;
}

// Uwaga: tablica NIE jest kopiowana. Funkcja zmienia oryginał.
void wzmocnij(int t[], int rozmiar, int bonus)
{
    for (int i = 0; i < rozmiar; i++)
    {
        t[i] += bonus;
    }
}

int main()
{
    const int ROZMIAR = 4;
    int ataki[ROZMIAR] = {5, 8, 3, 6};

    wypisz(ataki, ROZMIAR);
    cout << "Suma: " << suma(ataki, ROZMIAR) << endl;

    wzmocnij(ataki, ROZMIAR, 2);
    wypisz(ataki, ROZMIAR);
    return 0;
}
