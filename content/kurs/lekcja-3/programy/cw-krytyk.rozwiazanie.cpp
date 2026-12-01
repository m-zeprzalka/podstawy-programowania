#include <iostream>
using namespace std;

int main()
{
    int rzut;
    int atak;
    cout << "Rzut kością (1-20) i atak: ";
    cin >> rzut >> atak;

    int obrazenia = (rzut == 20) ? atak * 2 : atak;

    cout << "Obrażenia: " << obrazenia << endl;
    return 0;
}
