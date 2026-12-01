#include <iostream>
using namespace std;

int main()
{
    for (int tura = 1; tura <= 6; tura++)
    {
        if (tura % 3 == 0)
        {
            continue;   // pomiń resztę tej tury
        }
        cout << tura << " ";
    }
    cout << endl;
    return 0;
}
