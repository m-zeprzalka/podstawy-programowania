#include <iostream>
using namespace std;

int main()
{
    int ostatnia;
    cout << "Ile tur trwa walka? ";
    cin >> ostatnia;

    // Tury od 1 do ostatniej (włącznie): warunek z <=
    for (int tura = 1; tura <= ostatnia; tura++)
    {
        cout << tura << " ";
    }
    cout << endl;

    // Co druga tura: krok o 2
    for (int tura = 2; tura <= ostatnia; tura += 2)
    {
        cout << tura << " ";
    }
    cout << endl;
    return 0;
}
