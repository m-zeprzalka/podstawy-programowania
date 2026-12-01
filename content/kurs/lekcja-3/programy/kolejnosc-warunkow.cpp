#include <iostream>
using namespace std;

int main()
{
    int punkty;
    cout << "Punkty rankingowe: ";
    cin >> punkty;

    if (punkty >= 100)
    {
        cout << "Ranga: brąz" << endl;
    }
    else if (punkty >= 500)
    {
        cout << "Ranga: srebro" << endl;
    }
    else if (punkty >= 1000)
    {
        cout << "Ranga: złoto" << endl;
    }
    else
    {
        cout << "Ranga: brak" << endl;
    }
    return 0;
}
