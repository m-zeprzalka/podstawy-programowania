#include <iostream>
#include <cstdlib>   // rand, srand
#include <ctime>     // time
using namespace std;

int main()
{
    srand(time(NULL));
    // {} = same zera. Używamy licznik[1] … licznik[6], szuflada 0 zostaje nieużywana
    int licznik[7] = {};

    for (int i = 0; i < 6000; i++)
    {
        int rzut = 1 + rand() % 6;
        // wynik rzutu to od razu numer szuflady
        licznik[rzut]++;
    }

    int razem = 0;
    for (int oczko = 1; oczko <= 6; oczko++)
    {
        cout << oczko << ": " << licznik[oczko] << endl;
        razem += licznik[oczko];
    }
    cout << "Razem: " << razem << endl;
    return 0;
}
