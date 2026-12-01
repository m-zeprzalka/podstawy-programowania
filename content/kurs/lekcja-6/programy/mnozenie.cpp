#include <iostream>
using namespace std;

int main()
{
    const int N = 2;
    int a[N][N] = { {1, 2}, {3, 4} };
    int b[N][N] = { {5, 6}, {7, 8} };
    int c[N][N];

    // c[i][j] = wiersz i z a razy kolumna j z b
    for (int i = 0; i < N; i++)
    {
        for (int j = 0; j < N; j++)
        {
            int suma = 0;
            for (int k = 0; k < N; k++)
            {
                suma += a[i][k] * b[k][j];
            }
            c[i][j] = suma;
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
