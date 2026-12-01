#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 8;
    // punkty za strzały w tarczę
    int strzaly[ROZMIAR] = {7, 10, 3, 9, 10, 6, 8, 2};

    int min = strzaly[0];
    int maks = strzaly[0];
    int suma = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        if (strzaly[i] < min)
        {
            min = strzaly[i];
        }
        if (strzaly[i] > maks)
        {
            maks = strzaly[i];
        }
        suma += strzaly[i];
    }

    cout << "Najsłabsza: " << min << endl;
    cout << "Najlepsza: " << maks << endl;
    cout << "Średnia: " << static_cast<double>(suma) / ROZMIAR << endl;
    return 0;
}
