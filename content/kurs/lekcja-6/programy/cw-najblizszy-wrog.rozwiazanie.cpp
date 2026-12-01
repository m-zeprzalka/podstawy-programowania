#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    const int WROGOWIE = 4;
    // każdy wiersz to jeden wróg: {x, y}
    double wrogowie[WROGOWIE][2] = {
        {3, 4},
        {-1, 1},
        {6, 0},
        {2, -2}
    };
    // bohater stoi w punkcie (0, 0)

    int najblizszy = 0;
    double najmniejsza = sqrt(pow(wrogowie[0][0], 2) + pow(wrogowie[0][1], 2));
    for (int i = 1; i < WROGOWIE; i++)
    {
        double odleglosc = sqrt(pow(wrogowie[i][0], 2) + pow(wrogowie[i][1], 2));
        if (odleglosc < najmniejsza)
        {
            najmniejsza = odleglosc;
            najblizszy = i;
        }
    }
    cout << "Najbliższy wróg: indeks " << najblizszy
         << ", odległość " << najmniejsza << endl;
    return 0;
}
