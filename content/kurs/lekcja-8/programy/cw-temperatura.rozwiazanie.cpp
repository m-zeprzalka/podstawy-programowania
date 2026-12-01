#include <iostream>
using namespace std;

double celsjuszNaFahrenheit(double c)
{
    return c * 9 / 5 + 32;
}

double fahrenheitNaCelsjusz(double f)
{
    return (f - 32) * 5 / 9;
}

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
