#include <iostream>
using namespace std;

int main()
{
    int odleglosc;
    cout << "Odległość do celu: ";
    cin >> odleglosc;

    // „Między 3 a 5” to oba warunki naraz, czyli &&
    if (odleglosc >= 3 && odleglosc < 5)
    {
        cout << "Trafiasz z łuku." << endl;
    }
    else
    {
        cout << "Cel poza zasięgiem łuku." << endl;
    }
    return 0;
}
