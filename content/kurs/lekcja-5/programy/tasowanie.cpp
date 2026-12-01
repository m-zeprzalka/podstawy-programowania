#include <iostream>
#include <cstdlib>   // rand, srand
#include <ctime>     // time
using namespace std;

int main()
{
    const int ROZMIAR = 6;
    int talia[ROZMIAR] = {1, 2, 3, 4, 5, 6};   // karty z numerami
    srand(time(NULL));

    // Tasowanie: dla każdej pozycji wylosuj miejsce
    // od i do końca i zamień karty
    for (int i = 0; i < ROZMIAR; i++)
    {
        int los = i + rand() % (ROZMIAR - i);
        int tmp = talia[i];
        talia[i] = talia[los];
        talia[los] = tmp;
    }

    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << talia[i] << " ";
    }
    cout << endl;
    return 0;
}
