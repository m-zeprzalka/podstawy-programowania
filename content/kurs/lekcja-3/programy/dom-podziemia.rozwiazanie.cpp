#include <iostream>
using namespace std;

int main()
{
    int pietro;
    bool maPochodnie;
    cout << "Piętro podziemi (-3 do 0) i czy masz pochodnię (1/0): ";
    cin >> pietro >> maPochodnie;

    if (pietro < -3 || pietro > 0)
    {
        cout << "Nie ma takiego piętra." << endl;
    }
    else if (pietro == 0)
    {
        cout << "Jesteś na powierzchni." << endl;
    }
    else
    {
        // Zagnieżdżony if: pochodnia ma znaczenie tylko pod ziemią
        if (maPochodnie)
        {
            cout << "Widzisz drogę w ciemności." << endl;
        }
        else if (pietro == -1)
        {
            cout << "Jest ciemno, ale przez kraty wpada trochę światła." << endl;
        }
        else
        {
            cout << "Jest zupełnie ciemno. Wracasz na górę." << endl;
        }
    }
    return 0;
}
