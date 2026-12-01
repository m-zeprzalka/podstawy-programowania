#include <iostream>
using namespace std;

int main()
{
    int wybor;
    cout << "Wybierz drzwi (1-3): ";
    cin >> wybor;

    if (wybor == 3)
    {
        cout << "Za drzwiami jest skarb!" << endl;
    }
    else
    {
        cout << "Za drzwiami jest pusto." << endl;
    }
    cout << "Wybrane drzwi: " << wybor << endl;
    return 0;
}
