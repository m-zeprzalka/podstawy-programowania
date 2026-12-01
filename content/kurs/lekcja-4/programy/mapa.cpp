#include <iostream>
using namespace std;

int main()
{
    const int WIERSZE = 3;
    const int KOLUMNY = 5;

    // pętla zewnętrzna: wiersze
    for (int i = 0; i < WIERSZE; i++)
    {
        // pętla wewnętrzna: kolumny
        for (int j = 0; j < KOLUMNY; j++)
        {
            cout << "#";
        }
        cout << endl;   // koniec wiersza
    }
    return 0;
}
