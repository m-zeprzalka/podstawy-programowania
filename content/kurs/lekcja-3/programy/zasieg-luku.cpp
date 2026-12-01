#include <iostream>
using namespace std;

int main()
{
    int odleglosc;
    cout << "Odległość do celu (w polach): ";
    cin >> odleglosc;

    // x ∈ <3, 5): od 3 włącznie do 5, ale bez 5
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
