#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 8;
    int skrzynia[ROZMIAR];

    cout << "Wartości 8 przedmiotów: ";
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> skrzynia[i];
    }

    // 1. Zawartość
    cout << "Skrzynia: ";
    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << skrzynia[i] << " ";
    }
    cout << endl;

    // 2. Najcenniejszy
    int maks = skrzynia[0];
    int indeksMaks = 0;
    for (int i = 1; i < ROZMIAR; i++)
    {
        if (skrzynia[i] > maks)
        {
            maks = skrzynia[i];
            indeksMaks = i;
        }
    }
    cout << "Najcenniejszy: " << maks
         << " (szuflada " << indeksMaks << ")" << endl;

    // 3. Suma
    int suma = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        suma += skrzynia[i];
    }
    cout << "Wartość skrzyni: " << suma << endl;

    // 4. Rozdawanie jak karty: reszta z dzielenia indeksu
    //    przez 2 wskazuje gracza
    int gracz1 = 0;
    int gracz2 = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        if (i % 2 == 0)
        {
            gracz1 += skrzynia[i];
        }
        else
        {
            gracz2 += skrzynia[i];
        }
    }
    cout << "Gracz 1: " << gracz1 << endl;
    cout << "Gracz 2: " << gracz2 << endl;

    if (gracz1 > gracz2)
    {
        cout << "Więcej dostaje gracz 1." << endl;
    }
    else if (gracz2 > gracz1)
    {
        cout << "Więcej dostaje gracz 2." << endl;
    }
    else
    {
        cout << "Podział jest równy." << endl;
    }
    return 0;
}
