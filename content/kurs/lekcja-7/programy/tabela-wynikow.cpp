#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

int main()
{
    // left / right: do której strony dosunąć tekst
    // setw(n): szerokość tylko najbliższego elementu
    cout << left << setw(10) << "Gracz" << right << setw(8) << "Punkty"
         << setw(10) << "Procent" << endl;

    // fixed + setprecision(1): zawsze jedna cyfra po przecinku
    cout << fixed << setprecision(1);
    cout << left << setw(10) << "Aria" << right << setw(8) << 1250
         << setw(10) << 87.456 << endl;
    cout << left << setw(10) << "Borin" << right << setw(8) << 980
         << setw(10) << 91.0 << endl;
    cout << left << setw(10) << "Celeste" << right << setw(8) << 15
         << setw(10) << 42.75 << endl;
    return 0;
}
