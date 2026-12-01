#include <iostream>
using namespace std;

int main()
{
    int t[2][3] = {
        {1, 2, 3},
        {4, 5, 6}
    };
    int suma = 0;
    for (int k = 0; k < 3; k++)
    {
        suma += t[1][k];
    }
    cout << suma << " " << t[0][2] * t[1][0] << endl;
    return 0;
}
