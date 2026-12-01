#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    const double PI = 3.14159265358979;
    double promien;
    cout << "Promień zaklęcia: ";
    cin >> promien;

    double pole = PI * pow(promien, 2);
    double obwod = 2 * PI * promien;

    // round zaokrągla do całości, więc mnożymy przez 100, a potem dzielimy
    cout << "Pole: " << round(pole * 100) / 100 << endl;
    cout << "Obwód: " << round(obwod * 100) / 100 << endl;
    return 0;
}
