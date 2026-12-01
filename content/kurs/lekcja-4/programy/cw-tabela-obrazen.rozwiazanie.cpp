#include <iostream>
using namespace std;

int main()
{
    int atak;
    cout << "Atak bohatera: ";
    cin >> atak;

    for (int mnoznik = 1; mnoznik <= 5; mnoznik++)
    {
        cout << "x" << mnoznik << ": " << atak * mnoznik << endl;
    }
    return 0;
}
