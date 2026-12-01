#include <iostream>
using namespace std;

// Napisz dwie funkcje:
//  celsjuszNaFahrenheit(c): zwraca c * 9 / 5 + 32
//  fahrenheitNaCelsjusz(f): zwraca (f - 32) * 5 / 9
// Obie przyjmują i zwracają double.

int main()
{
    double c;
    double f;
    cout << "Temperatura kuźni w °C: ";
    cin >> c;
    cout << "To " << celsjuszNaFahrenheit(c) << " °F" << endl;
    cout << "Temperatura lodowej jaskini w °F: ";
    cin >> f;
    cout << "To " << fahrenheitNaCelsjusz(f) << " °C" << endl;
    return 0;
}
