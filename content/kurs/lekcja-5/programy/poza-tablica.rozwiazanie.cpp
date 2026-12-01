#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 4;
    int druzyna[ROZMIAR] = {30, 25, 40, 18};   // życie drużyny

    // Ostatni indeks to ROZMIAR - 1, więc warunek to <, a nie <=
    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << druzyna[i] << " ";
    }
    cout << endl;
    return 0;
}
