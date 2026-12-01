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

    int przekatna = 0;
    for (int i = 0; i < N; i++)
    {
        przekatna += t[i][i];
    }
    cout << "Przekątna: " << przekatna << endl;

    bool symetryczna = true;
    for (int w = 0; w < N; w++)
    {
        for (int k = 0; k < N; k++)
        {
            if (t[w][k] != t[k][w])
            {
                symetryczna = false;
            }
        }
    }
    if (symetryczna)
    {
        cout << "Symetryczna" << endl;
    }
    else
    {
        cout << "Niesymetryczna" << endl;
    }
    return 0;
}
