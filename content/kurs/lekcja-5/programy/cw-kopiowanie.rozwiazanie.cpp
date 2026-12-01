#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 4;
    int bohater[ROZMIAR] = {10, 8, 6, 3};
    int klon[ROZMIAR];

    // Tablic nie da się przypisać, kopiujemy element po elemencie
    for (int i = 0; i < ROZMIAR; i++)
    {
        klon[i] = bohater[i];
    }

    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << klon[i] << " ";
    }
    cout << endl;
    return 0;
}
