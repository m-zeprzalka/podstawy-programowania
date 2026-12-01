#include <iostream>
using namespace std;

int main()
{
    int t[5] = {3, 1, 4, 1, 5};
    int m = 0;
    for (int i = 1; i < 5; i++)
    {
        if (t[i] > t[m])
        {
            m = i;
        }
    }
    cout << m << " " << t[m] << endl;
    return 0;
}
