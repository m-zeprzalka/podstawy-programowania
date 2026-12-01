#include <iostream>
using namespace std;

int maksimum(int t[], int rozmiar)
{
    int maks = t[0];
    for (int i = 1; i < rozmiar; i++)
    {
        if (t[i] > maks)
        {
            maks = t[i];
        }
    }
    return maks;
}

int main()
{
    const int ROZMIAR = 5;
    int ciosy[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> ciosy[i];
    }
    cout << "Największy cios: " << maksimum(ciosy, ROZMIAR) << endl;
    return 0;
}
