#include <iostream>
using namespace std;

int main()
{
    int tura;
    cout << "Numer tury: ";
    cin >> tura;

    // Porównanie samo jest wartością typu bool
    bool parzysta = (tura % 2 == 0);

    cout << "Tura parzysta: " << parzysta << endl;
    return 0;
}
