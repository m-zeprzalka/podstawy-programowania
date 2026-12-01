#include <iostream>
using namespace std;

int main()
{
    const int N = 4;
    int macierz[N][N];

    // Jedynki na przekątnej (wiersz == kolumna), zera poza nią
    for (int w = 0; w < N; w++)
    {
        for (int k = 0; k < N; k++)
        {
            if (w == k)
            {
                macierz[w][k] = 1;
            }
            else
            {
                macierz[w][k] = 0;
            }
        }
    }

    for (int w = 0; w < N; w++)
    {
        for (int k = 0; k < N; k++)
        {
            cout << macierz[w][k] << " ";
        }
        cout << endl;
    }
    return 0;
}
