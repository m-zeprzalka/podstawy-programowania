#include <iostream>
using namespace std;

int main()
{
    double celsjusz;
    cout << "Temperatura oddechu smoka w °C: ";
    cin >> celsjusz;

    // Najpierw mnożenie przez 9 na liczbie z ułamkiem, potem dzielenie przez 5
    double fahrenheit = celsjusz * 9 / 5 + 32;
    double kelwiny = celsjusz + 273.15;

    cout << "Fahrenheit: " << fahrenheit << endl;
    cout << "Kelwiny: " << kelwiny << endl;
    return 0;
}
