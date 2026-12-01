#include <iostream>
using namespace std;

int main()
{
    int zloto = 1;
    int tura = 0;
    while (zloto < 50)
    {
        zloto *= 3;
        tura++;
    }
    cout << tura << " " << zloto << endl;
    return 0;
}
