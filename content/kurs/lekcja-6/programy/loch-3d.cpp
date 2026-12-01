#include <iostream>
using namespace std;

int main()
{
    const int PIETRA = 2;
    const int WIERSZE = 2;
    const int KOLUMNY = 3;
    // [piętro][wiersz][kolumna]: dwie warstwy jak w programie graficznym
    int loch[PIETRA][WIERSZE][KOLUMNY] = {
        { {1, 0, 0}, {0, 0, 2} },   // piętro 0
        { {0, 3, 0}, {1, 0, 0} }    // piętro 1
    };

    for (int p = 0; p < PIETRA; p++)
    {
        cout << "Piętro " << p << ":" << endl;
        for (int w = 0; w < WIERSZE; w++)
        {
            for (int k = 0; k < KOLUMNY; k++)
            {
                cout << loch[p][w][k] << " ";
            }
            cout << endl;
        }
    }
    return 0;
}
