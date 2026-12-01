#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 5;
    int tury[ROZMIAR] = {1, 2, 3, 4, 5};
    int ile;
    cout << "Ile tur minęło? ";
    cin >> ile;

    for (int k = 0; k < ile; k++)
    {
        int pierwszy = tury[0];
        for (int i = 0; i < ROZMIAR - 1; i++)
        {
            tury[i] = tury[i + 1];
        }
        tury[ROZMIAR - 1] = pierwszy;
    }

    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << tury[i] << " ";
    }
    cout << endl;
    return 0;
}
