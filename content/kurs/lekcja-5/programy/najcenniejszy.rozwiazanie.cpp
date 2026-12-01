#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 6;
    int lup[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> lup[i];
    }

    int maks = lup[0];   // na start: pierwszy element
    int indeksMaks = 0;
    for (int i = 1; i < ROZMIAR; i++)
    {
        // > zostawia pierwsze wystąpienie przy remisie
        if (lup[i] > maks)
        {
            maks = lup[i];
            indeksMaks = i;
        }
    }
    cout << "Najcenniejszy: " << maks
         << " (szuflada " << indeksMaks << ")" << endl;
    return 0;
}
