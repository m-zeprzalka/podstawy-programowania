#include <iostream>
using namespace std;

int main()
{
    const int MAKS = 9;
    int tabliczka[MAKS][MAKS];
    int n;
    cout << "Rozmiar tabliczki (1-9): ";
    cin >> n;

    for (int w = 0; w < n; w++)
    {
        for (int k = 0; k < n; k++)
        {
            tabliczka[w][k] = (w + 1) * (k + 1);
        }
    }

    for (int w = 0; w < n; w++)
    {
        for (int k = 0; k < n; k++)
        {
            cout << tabliczka[w][k] << " ";
        }
        cout << endl;
    }
    return 0;
}
