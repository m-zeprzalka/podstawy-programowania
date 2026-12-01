#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    const double PI = 3.14159265358979;
    const int PROMIEN = 10;

    // Nietoperz krąży wokół punktu (0, 0) co 45 stopni
    for (int stopnie = 0; stopnie < 360; stopnie += 45)
    {
        double kat = stopnie * PI / 180;   // stopnie na radiany
        // round: do najbliższej całkowitej (samo przypisanie do int
        // obcięłoby ułamek, np. 9.99 dałoby 9)
        int x = round(PROMIEN * cos(kat));
        int y = round(PROMIEN * sin(kat));
        cout << stopnie << "°: x = " << x << ", y = " << y << endl;
    }
    return 0;
}
