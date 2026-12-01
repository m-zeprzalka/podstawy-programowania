#include <iostream>
using namespace std;

int main()
{
    int godzina;
    cout << "Godzina w grze (0-23): ";
    cin >> godzina;

    // Najpierw odrzucamy złe dane, potem progi od najmniejszego
    if (godzina < 0 || godzina > 23)
    {
        cout << "Zła godzina." << endl;
    }
    else if (godzina <= 5)
    {
        cout << "Noc" << endl;
    }
    else if (godzina <= 11)
    {
        cout << "Rano" << endl;
    }
    else if (godzina <= 17)
    {
        cout << "Dzień" << endl;
    }
    else
    {
        cout << "Wieczór" << endl;
    }
    return 0;
}
