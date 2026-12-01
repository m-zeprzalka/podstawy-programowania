#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

int main()
{
    cout << fixed << setprecision(2);
    cout << left << setw(10) << "Gulasz" << right << setw(8) << 28.5 << endl;
    cout << left << setw(10) << "Kompot" << right << setw(8) << 6.0 << endl;
    cout << left << setw(10) << "Razem" << right << setw(8) << 34.5 << endl;
    return 0;
}
