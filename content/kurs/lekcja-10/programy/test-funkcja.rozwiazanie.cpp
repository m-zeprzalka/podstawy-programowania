#include <iostream>
using namespace std;

int ilePowyzej(int t[], int rozmiar, int prog)
{
    int ile = 0;
    for (int i = 0; i < rozmiar; i++)
    {
        if (t[i] > prog)
        {
            ile++;
        }
    }
    return ile;
}

int main()
{
    const int ROZMIAR = 6;
    int wyniki[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> wyniki[i];
    }
    int prog;
    cin >> prog;
    cout << "Powyżej progu: " << ilePowyzej(wyniki, ROZMIAR, prog) << endl;
    return 0;
}
