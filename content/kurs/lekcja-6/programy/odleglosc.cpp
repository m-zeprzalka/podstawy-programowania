#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    double bohaterX = 1;
    double bohaterY = 2;
    double wrogX = 4;
    double wrogY = 6;

    // Twierdzenie Pitagorasa: odległość = pierwiastek z (dx² + dy²)
    double dx = wrogX - bohaterX;
    double dy = wrogY - bohaterY;
    double odleglosc = sqrt(pow(dx, 2) + pow(dy, 2));

    cout << "Odległość do wroga: " << odleglosc << endl;
    cout << "Pierwiastek z 2: " << sqrt(2) << endl;
    cout << "2 do potęgi 10: " << pow(2, 10) << endl;
    cout << "Wartość bezwzględna z -7: " << abs(-7) << endl;
    return 0;
}
