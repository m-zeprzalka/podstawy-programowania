#include <iostream>
using namespace std;

int main()
{
    int tura;
    cout << "Numer tury: ";
    cin >> tura;

    bool parzysta;
    if (tura % 2 == 0)
        parzysta = true;
    else
        parzysta = false;

    cout << "Tura parzysta: " << parzysta << endl;
    return 0;
}
