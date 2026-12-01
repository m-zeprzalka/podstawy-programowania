#include <iostream>
using namespace std;

int main()
{
    int cel;
    cout << "Ile metrów ma mieć smok? ";
    cin >> cel;

    int dlugosc = 1;
    int lata = 0;
    // pętla warunkowa: liczba lat wynika z obliczeń
    while (dlugosc < cel)
    {
        dlugosc *= 2;
        lata++;
    }
    cout << "Lat: " << lata << endl;
    return 0;
}
