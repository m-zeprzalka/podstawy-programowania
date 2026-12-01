#include <iostream>
using namespace std;

int main()
{
    int krok;
    cout << "O ile procent rośnie pasek? ";
    cin >> krok;

    int procent = 0;
    while (procent <= 100)
    {
        cout << "Ładowanie: " << procent << "%" << endl;
        procent += krok;
    }
    return 0;
}
