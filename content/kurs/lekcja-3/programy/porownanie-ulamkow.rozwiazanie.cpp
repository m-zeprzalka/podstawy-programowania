#include <iostream>
#include <cmath>
using namespace std;

int main()
{
    double eliksir = 0.1 + 0.2;   // dwie porcje do kociołka

    // fabs to wartość bezwzględna: liczby są „równe”, gdy różnią się o bardzo mało
    if (fabs(eliksir - 0.3) < 0.0001)
    {
        cout << "Eliksir gotowy." << endl;
    }
    else
    {
        cout << "Zła proporcja!" << endl;
    }
    return 0;
}
