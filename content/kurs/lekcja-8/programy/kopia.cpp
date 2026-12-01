#include <iostream>
using namespace std;

void ulecz(int zycie)
{
    zycie += 20;   // zmienia KOPIĘ, a nie zmienną z main
    cout << "W funkcji: " << zycie << endl;
}

int main()
{
    int zycie = 50;
    ulecz(zycie);   // do funkcji trafia kopia wartości 50
    cout << "W main: " << zycie << endl;
    return 0;
}
