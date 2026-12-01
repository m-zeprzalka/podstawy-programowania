#include <iostream>
using namespace std;

int main()
{
    int ile = 0;
    // od 1, bo tura 0 nie istnieje
    for (int tura = 1; tura <= 100; tura++)
    {
        if (tura % 3 == 0 && tura % 7 == 0)
        {
            cout << tura << " ";
            ile++;
        }
    }
    cout << endl;
    cout << "Fale bossa: " << ile << endl;
    return 0;
}
