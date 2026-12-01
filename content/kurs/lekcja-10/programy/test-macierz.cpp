#include <iostream>
using namespace std;

int main()
{
    const int N = 3;
    int t[N][N];
    for (int w = 0; w < N; w++)
    {
        for (int k = 0; k < N; k++)
        {
            cin >> t[w][k];
        }
    }

    // 1. Wypisz sumę elementów na przekątnej: „Przekątna: S”.
    // 2. Sprawdź, czy macierz jest symetryczna (t[w][k] == t[k][w]
    //    dla wszystkich par). Wypisz „Symetryczna” albo „Niesymetryczna”.

    return 0;
}
