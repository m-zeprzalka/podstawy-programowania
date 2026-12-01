#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    const int WIERSZE = 5;
    const int KOLUMNY = 7;
    char mapa[WIERSZE][KOLUMNY] = {
        {'#', '#', '#', '#', '#', '#', '#'},
        {'#', '@', '.', '$', '.', '.', '#'},
        {'#', '.', '#', '#', '.', '$', '#'},
        {'#', '$', '.', '.', '.', 'E', '#'},
        {'#', '#', '#', '#', '#', '#', '#'}
    };
    int bohaterW = 1;   // wiersz bohatera
    int bohaterK = 1;   // kolumna bohatera
    const int WYJSCIE_W = 3;
    const int WYJSCIE_K = 5;
    int skarby = 0;
    bool wyjscie = false;
    char komenda;

    cin >> komenda;
    while (komenda != 'q' && !wyjscie)
    {
        int noweW = bohaterW;
        int noweK = bohaterK;
        switch (komenda)
        {
            case 'w':
                noweW--;
                break;
            case 's':
                noweW++;
                break;
            case 'a':
                noweK--;
                break;
            case 'd':
                noweK++;
                break;
        }

        if (mapa[noweW][noweK] == '#')
        {
            cout << "Ściana!" << endl;
        }
        else
        {
            if (mapa[noweW][noweK] == '$')
            {
                skarby++;
                cout << "Skarb!" << endl;
            }
            if (mapa[noweW][noweK] == 'E')
            {
                wyjscie = true;
            }
            mapa[bohaterW][bohaterK] = '.';
            bohaterW = noweW;
            bohaterK = noweK;
            mapa[bohaterW][bohaterK] = '@';
        }

        if (!wyjscie)
        {
            cin >> komenda;
        }
    }

    for (int w = 0; w < WIERSZE; w++)
    {
        for (int k = 0; k < KOLUMNY; k++)
        {
            cout << mapa[w][k];
        }
        cout << endl;
    }
    cout << "Skarby: " << skarby << endl;

    if (wyjscie)
    {
        cout << "Wyjście znalezione!" << endl;
    }
    else
    {
        double dw = WYJSCIE_W - bohaterW;
        double dk = WYJSCIE_K - bohaterK;
        cout << "Odległość do wyjścia: " << sqrt(dw * dw + dk * dk) << endl;
    }
    return 0;
}
