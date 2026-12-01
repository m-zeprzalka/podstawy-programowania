#include <iostream>
using namespace std;

int main()
{
    char runa;
    cout << "Wpisz runę (jeden znak): ";
    cin >> runa;

    cout << "Kod: " << (int)runa << endl;
    cout << "Następna: " << (char)(runa + 1) << endl;
    return 0;
}
