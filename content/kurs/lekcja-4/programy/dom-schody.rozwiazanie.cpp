#include <iostream>
using namespace std;

int main()
{
    int wysokosc;
    cout << "Ile stopni mają schody? ";
    cin >> wysokosc;

    for (int i = 1; i <= wysokosc; i++)
    {
        for (int j = 1; j <= i; j++)
        {
            cout << j;
        }
        cout << endl;
    }
    return 0;
}
