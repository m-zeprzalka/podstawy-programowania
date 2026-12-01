#include <iostream>
using namespace std;

int main()
{
    const int N = 2;
    int a[N][N];
    int b[N][N];
    int c[N][N];

    // Wczytanie: najpierw cztery liczby macierzy a, potem cztery b
    for (int i = 0; i < N; i++)
    {
        for (int j = 0; j < N; j++)
        {
            cin >> a[i][j];
        }
    }
    for (int i = 0; i < N; i++)
    {
        for (int j = 0; j < N; j++)
        {
            cin >> b[i][j];
        }
    }

    // Policz c = a · b (wiersz razy kolumna).
    for (int i = 0; i < N; i++)
    {
        for (int j = 0; j < N; j++)
        {
            c[i][j] = 0;
        }
    }

    for (int i = 0; i < N; i++)
    {
        for (int j = 0; j < N; j++)
        {
            cout << c[i][j] << " ";
        }
        cout << endl;
    }
    return 0;
}
