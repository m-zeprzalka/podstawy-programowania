#include <iostream>
#include <cstdlib>
#include <ctime>
using namespace std;

// Napisz funkcję rzutKoscia(min, max), która zwraca
// losową liczbę całkowitą od min do max (włącznie).

int main()
{
    srand(time(NULL));
    int najmniejszy = 1000;
    int najwiekszy = -1000;
    for (int i = 0; i < 1000; i++)
    {
        int rzut = rzutKoscia(5, 10);
        if (rzut < najmniejszy)
        {
            najmniejszy = rzut;
        }
        if (rzut > najwiekszy)
        {
            najwiekszy = rzut;
        }
    }
    cout << "Najmniejszy: " << najmniejszy << endl;
    cout << "Największy: " << najwiekszy << endl;
    return 0;
}
