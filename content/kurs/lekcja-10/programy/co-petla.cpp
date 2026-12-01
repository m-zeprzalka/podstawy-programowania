#include <iostream>
using namespace std;

int main()
{
    int suma = 0;
    for (int i = 1; i <= 10; i += 3)
    {
        suma += i;
    }
    cout << suma << endl;
    return 0;
}
