#include <iostream>
using namespace std;

int main()
{
    int punkty;
    cout << "Punkty rankingowe: ";
    cin >> punkty;

    // Od najwyższego progu: każdy następny warunek dotyczy tylko mniejszych wyników
    if (punkty >= 1000)
    {
        cout << "Ranga: złoto" << endl;
    }
    else if (punkty >= 500)
    {
        cout << "Ranga: srebro" << endl;
    }
    else if (punkty >= 100)
    {
        cout << "Ranga: brąz" << endl;
    }
    else
    {
        cout << "Ranga: brak" << endl;
    }
    return 0;
}
