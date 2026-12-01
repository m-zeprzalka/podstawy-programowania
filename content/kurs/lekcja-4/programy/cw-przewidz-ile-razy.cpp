#include <iostream>
using namespace std;

int main()
{
    int a = 0;
    for (int i = 0; i < 5; i++)
    {
        a++;
    }

    int b = 0;
    for (int i = 1; i <= 5; i++)
    {
        b++;
    }

    int c = 0;
    for (int i = 5; i < 5; i++)
    {
        c++;
    }

    cout << a << " " << b << " " << c << endl;
    return 0;
}
