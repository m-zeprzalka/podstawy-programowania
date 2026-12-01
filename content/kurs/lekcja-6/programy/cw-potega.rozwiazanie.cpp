#include <iostream>
using namespace std;

int main()
{
    int bok = 5;
    // ^ to nie potęga. Kwadrat: bok * bok (albo pow(bok, 2) z <cmath>)
    int pole = bok * bok;
    cout << "Pole areny: " << pole << endl;
    return 0;
}
