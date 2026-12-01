#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    const double ZASIEG = 5;
    double bohaterX;
    double bohaterY;
    double celX;
    double celY;
    cout << "Pozycja łucznika (x y): ";
    cin >> bohaterX >> bohaterY;
    cout << "Pozycja celu (x y): ";
    cin >> celX >> celY;

    double dx = celX - bohaterX;
    double dy = celY - bohaterY;
    double odleglosc = sqrt(dx * dx + dy * dy);
    cout << "Odległość: " << odleglosc << endl;

    if (odleglosc <= ZASIEG)
    {
        cout << "Cel w zasięgu!" << endl;
    }
    else
    {
        cout << "Za daleko." << endl;
    }
    return 0;
}
