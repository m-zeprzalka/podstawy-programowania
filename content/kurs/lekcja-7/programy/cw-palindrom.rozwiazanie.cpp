#include <iostream>
#include <string>
using namespace std;

int main()
{
    string slowo;
    cout << "Słowo: ";
    cin >> slowo;

    bool palindrom = true;
    int n = slowo.length();
    for (int i = 0; i < n / 2; i++)
    {
        // pierwszy z ostatnim, drugi z przedostatnim…
        if (slowo[i] != slowo[n - 1 - i])
        {
            palindrom = false;
        }
    }

    if (palindrom)
    {
        cout << "To palindrom!" << endl;
    }
    else
    {
        cout << "To nie palindrom." << endl;
    }
    return 0;
}
