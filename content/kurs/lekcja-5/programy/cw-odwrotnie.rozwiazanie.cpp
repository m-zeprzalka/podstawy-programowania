#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 5;
    int kolejka[ROZMIAR];
    for (int i = 0; i < ROZMIAR; i++)
    {
        cin >> kolejka[i];
    }

    // Od ostatniego indeksu (ROZMIAR - 1) do zera
    for (int i = ROZMIAR - 1; i >= 0; i--)
    {
        cout << kolejka[i] << " ";
    }
    cout << endl;
    return 0;
}
