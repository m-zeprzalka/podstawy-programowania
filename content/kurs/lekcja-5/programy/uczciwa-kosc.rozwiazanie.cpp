#include <iostream>
#include <cstdlib>   // rand, srand
#include <ctime>     // time
using namespace std;

int main()
{
    srand(time(NULL));
    int jedynki = 0;
    int szostki = 0;
    int pozaZakresem = 0;

    for (int i = 0; i < 1000; i++)
    {
        // rand() % 6 daje 0..5, a + 1 przesuwa wynik na 1..6
        int rzut = 1 + rand() % 6;

        if (rzut == 1)
        {
            jedynki++;
        }
        if (rzut == 6)
        {
            szostki++;
        }
        if (rzut < 1 || rzut > 6)
        {
            pozaZakresem++;
        }
    }

    cout << "Jedynki: " << jedynki << endl;
    cout << "Szóstki: " << szostki << endl;
    cout << "Poza zakresem: " << pozaZakresem << endl;
    return 0;
}
